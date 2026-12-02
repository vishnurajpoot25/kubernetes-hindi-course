// Shop API: Express + MySQL + Redis (cache-aside). Kubernetes demo ke liye extra endpoints:
//   /api/health  liveness  (process zinda hai?)
//   /api/ready   readiness (MySQL + Redis se baat ho rahi hai?)
//   /api/info    pod ka naam + app version (rolling update / load balancing dikhane ke liye)
//   /api/heavy   CPU load (HPA demo)
//   /api/leak    memory bharo (memory limit -> OOMKilled demo)
const express = require("express");
const mysql = require("mysql2/promise");
const Redis = require("ioredis");
const os = require("os");

const env = (k, d) => process.env[k] ?? d;
const PORT = Number(env("PORT", 3000));
const VERSION = env("APP_VERSION", "v1");
const CACHE_TTL = Number(env("CACHE_TTL_SECONDS", 30));

const pool = mysql.createPool({
  host: env("DB_HOST", "localhost"),
  port: Number(env("DB_PORT", 3306)),
  user: env("DB_USER", "root"),
  password: env("DB_PASSWORD", ""),
  database: env("DB_NAME", "shopdb"),
  connectionLimit: 5,
  // MySQL 8 ka login (caching_sha2_password) TLS maangta hai. MySQL 8 khud self-signed certificate banata hai,
  // isliye demo mein TLS on hai par certificate verify nahi. Production (jaise RDS) mein CA bundle se verify karo.
  ssl: env("DB_SSL", "true") === "true" ? { rejectUnauthorized: false } : undefined,
});

const redis = new Redis({
  host: env("REDIS_HOST", "localhost"),
  port: Number(env("REDIS_PORT", 6379)),
  lazyConnect: true,
  maxRetriesPerRequest: 1,
  retryStrategy: (n) => Math.min(n * 500, 5000),
});
redis.on("error", (e) => console.error("redis:", e.message));

let dbReady = false;
async function initDb() {
  // MySQL pod/DB thoda der se ready hota hai, isliye retry karte raho
  for (;;) {
    try {
      await pool.query(`CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        price INT NOT NULL)`);
      const [[{ n }]] = await pool.query("SELECT COUNT(*) AS n FROM products");
      if (n === 0) {
        await pool.query("INSERT INTO products (name, price) VALUES ?", [[
          ["Mechanical Keyboard", 3499], ["Wireless Mouse", 899], ["USB-C Hub", 1599],
          ["27\" Monitor", 15999], ["Laptop Stand", 1299], ["Noise Cancelling Headphones", 7999],
        ]]);
      }
      dbReady = true;
      console.log("db ready");
      return;
    } catch (e) {
      console.error("db not ready, retrying in 3s:", e.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

const app = express();
app.use(express.json());
require("./observability").install(app);   // Part 2: /metrics, JSON logs, request id, chaos switch

// Har response mein pod ka naam: Service kaise load balance karta hai, ye dikhta hai
app.use((req, res, next) => {
  res.set("X-Pod", os.hostname());
  next();
});

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/ready", async (req, res) => {
  try {
    if (!dbReady) throw new Error("db init pending");
    await pool.query("SELECT 1");
    if (redis.status !== "ready") await redis.connect().catch(() => {});
    await redis.ping();
    res.json({ ready: true });
  } catch (e) {
    res.status(503).json({ ready: false, error: e.message });
  }
});

app.get("/api/info", (req, res) =>
  res.json({ pod: os.hostname(), version: VERSION, node: env("NODE_NAME", "unknown"), uptimeSec: Math.round(process.uptime()) }));

app.get("/api/products", async (req, res) => {
  const t0 = Date.now();
  try {
    const cached = await redis.get("products").catch(() => null);
    if (cached) {
      return res.json({ source: "redis (cache HIT)", ms: Date.now() - t0, pod: os.hostname(), version: VERSION, products: JSON.parse(cached) });
    }
    const [rows] = await pool.query("SELECT id, name, price FROM products ORDER BY id");
    await redis.set("products", JSON.stringify(rows), "EX", CACHE_TTL).catch(() => {});
    res.json({ source: "mysql (cache MISS)", ms: Date.now() - t0, pod: os.hostname(), version: VERSION, products: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/products", async (req, res) => {
  const { name, price } = req.body || {};
  if (!name || !Number.isInteger(price)) return res.status(400).json({ error: "name aur integer price chahiye" });
  try {
    const [r] = await pool.query("INSERT INTO products (name, price) VALUES (?, ?)", [name, price]);
    await redis.del("products").catch(() => {}); // cache purana ho gaya
    res.status(201).json({ id: r.insertId, name, price });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// CPU kaam: n tak square roots jodo (HPA ko CPU badhta dikhe)
app.get("/api/heavy", (req, res) => {
  const n = Math.min(Number(req.query.n) || 2_000_000, 20_000_000);
  let x = 0;
  for (let i = 0; i < n; i++) x += Math.sqrt(i);
  res.json({ pod: os.hostname(), n, result: Math.round(x) });
});

// Memory bharo: har call pe `mb` MB pakad ke rakho. Memory limit cross hui -> OOMKilled
const hog = [];
app.get("/api/leak", (req, res) => {
  const mb = Math.min(Number(req.query.mb) || 50, 500);
  hog.push(Buffer.alloc(mb * 1024 * 1024, 1));
  res.json({ pod: os.hostname(), heldMB: hog.length * mb, rssMB: Math.round(process.memoryUsage().rss / 1048576) });
});

const server = app.listen(PORT, () => console.log(`shop-backend ${VERSION} on :${PORT} (pod ${os.hostname()})`));
initDb();

// Graceful shutdown: Kubernetes pod band karte waqt SIGTERM bhejta hai
process.on("SIGTERM", () => {
  console.log("SIGTERM mila, connections band kar rahe hain");
  server.close(() => {
    pool.end().catch(() => {});
    redis.quit().catch(() => {});
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 10000).unref();
});

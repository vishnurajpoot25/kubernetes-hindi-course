// Part 2: app ko "observable" banao
//   1) /metrics      -> Prometheus format (requests, errors, latency histogram + Node.js default metrics)
//   2) JSON logs     -> har request ki ek line, request id ke saath (Loki mein search karne ke liye)
//   3) chaos switch  -> env CHAOS_ERROR_RATE / CHAOS_DELAY_MS (saare pods), ya POST /api/chaos (sirf ek pod)
const client = require("prom-client");
const crypto = require("crypto");
const os = require("os");

client.collectDefaultMetrics({ prefix: "shop_" });          // CPU, memory, event loop lag, GC...

const httpRequests = new client.Counter({
  name: "http_requests_total",
  help: "Total HTTP requests",
  labelNames: ["method", "route", "status"],
});
const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
});

// env se saare pods ek saath:  kubectl set env deploy/backend CHAOS_ERROR_RATE=0.3 CHAOS_DELAY_MS=800
const chaos = { errorRate: Number(process.env.CHAOS_ERROR_RATE) || 0, delayMs: Number(process.env.CHAOS_DELAY_MS) || 0 };

function log(level, msg, fields = {}) {
  process.stdout.write(JSON.stringify({ ts: new Date().toISOString(), level, msg, pod: os.hostname(), ...fields }) + "\n");
}

function install(app) {
  // request id + metrics + one JSON log line per request
  app.use((req, res, next) => {
    req.id = req.get("X-Request-Id") || crypto.randomUUID();
    res.set("X-Request-Id", req.id);
    const end = httpDuration.startTimer();
    res.on("finish", () => {
      const route = req.route ? req.baseUrl + req.route.path : (req.routeLabel || "unmatched");
      const labels = { method: req.method, route, status: String(res.statusCode) };
      httpRequests.inc(labels);
      const seconds = end(labels);
      if (route !== "/metrics") {
        log(res.statusCode >= 500 ? "error" : "info", "request",
            { requestId: req.id, method: req.method, route, status: res.statusCode, ms: Math.round(seconds * 1000) });
      }
    });
    next();
  });

  // chaos: sirf /api/products pe (health/ready/metrics pe nahi, warna pods restart ho jayenge)
  app.use("/api/products", async (req, res, next) => {
    req.routeLabel = "/api/products";      // chaos ki 500 bhi sahi route ke naam se gini jaaye
    if (chaos.delayMs) await new Promise((r) => setTimeout(r, chaos.delayMs));
    if (Math.random() < chaos.errorRate) return res.status(500).json({ error: "chaos: injected failure" });
    next();
  });

  app.post("/api/chaos", (req, res) => {
    chaos.errorRate = Math.max(0, Math.min(1, Number(req.body?.errorRate) || 0));
    chaos.delayMs = Math.max(0, Math.min(10000, Number(req.body?.delayMs) || 0));
    log("warn", "chaos updated", chaos);
    res.json(chaos);
  });

  app.get("/metrics", async (req, res) => {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
  });
}

module.exports = { install, log };

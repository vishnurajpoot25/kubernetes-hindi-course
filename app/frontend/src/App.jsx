import { useEffect, useState } from "react";

// Frontend hamesha relative "/api" call karta hai. Kubernetes mein Ingress "/api" ko backend Service pe bhejta hai.
export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [hits, setHits] = useState([]);

  async function load() {
    setError("");
    try {
      const r = await fetch("/api/products");
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      setData(d);
      setHits((h) => [{ pod: d.pod, source: d.source, ms: d.ms, version: d.version }, ...h].slice(0, 8));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="page">
      <header>
        <span className="logo">&lt;/&gt;</span>
        <h1>K8s Shop</h1>
        {data && <span className="ver">backend {data.version}</span>}
      </header>

      <button onClick={load}>Refresh</button>
      {error && <p className="err">API error: {error}</p>}

      {data && (
        <p className="meta">
          Data aaya: <b>{data.source}</b> in {data.ms} ms · pod <code>{data.pod}</code>
        </p>
      )}

      <div className="grid">
        {data?.products.map((p) => (
          <div className="card" key={p.id}>
            <div className="name">{p.name}</div>
            <div className="price">₹{p.price.toLocaleString("en-IN")}</div>
          </div>
        ))}
      </div>

      <h2>Last requests (kaunsa pod jawab de raha hai)</h2>
      <table>
        <thead><tr><th>Pod</th><th>Version</th><th>Source</th><th>ms</th></tr></thead>
        <tbody>
          {hits.map((h, i) => (
            <tr key={i}><td><code>{h.pod}</code></td><td>{h.version}</td><td>{h.source}</td><td>{h.ms}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

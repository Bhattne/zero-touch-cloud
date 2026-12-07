const nodes = [
  { id: "node-1", name: "Web Server 1 (real EC2)", real: true },
  { id: "node-2", name: "Web Server 2 (virtual)", real: false },
  { id: "node-3", name: "Web Server 3 (virtual)", real: false },
].map((n) => ({ ...n, healthy: true, active: 0, requests: 0 }));

let algorithm = "round_robin";
let rr = 0;
let total = 0;

function pick() {
  const healthy = nodes.filter((n) => n.healthy);
  if (!healthy.length) return null;
  if (algorithm === "least_connections")
    return healthy.reduce((a, b) => (b.active < a.active ? b : a));
  const n = healthy[rr % healthy.length];
  rr++;
  return n;
}

function simulate(count = 50) {
  let dropped = 0;
  for (let i = 0; i < count; i++) {
    const n = pick();
    if (!n) { dropped++; continue; }
    n.active++; n.requests++; total++;
    const c = nodes[Math.floor(Math.random() * nodes.length)];
    if (c.active > 0 && Math.random() < 0.6) c.active--;
  }
  return dropped;
}

function getState() {
  return {
    algorithm,
    totalRequests: total,
    nodes: nodes.map((n) => ({
      ...n,
      share: total ? Math.round((n.requests / total) * 100) : 0,
    })),
  };
}

function setAlgorithm(a) {
  if (a === "round_robin" || a === "least_connections") algorithm = a;
}

function toggle(id) {
  const n = nodes.find((x) => x.id === id);
  if (n) n.healthy = !n.healthy;
}

function reset() {
  total = 0; rr = 0;
  nodes.forEach((n) => { n.active = 0; n.requests = 0; n.healthy = true; });
}

// Voice/text command: "balance the load"
function handle(value) {
  if (value === "round_robin" || value === "least_connections") algorithm = value;
  const dropped = simulate(60);
  const s = getState();
  const dist = s.nodes.map((n) => `${n.id}: ${n.share}%`).join(", ");
  return {
    success: true,
    message:
      `Balanced 60 requests using ${algorithm.replace("_", " ")}. Distribution: ${dist}` +
      (dropped ? `. ${dropped} dropped (no healthy server)` : ""),
  };
}

module.exports = { getState, simulate, setAlgorithm, toggle, reset, handle };
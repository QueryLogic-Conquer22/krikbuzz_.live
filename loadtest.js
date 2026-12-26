// 50 WebSocket clients: did every ball reach every client within 1 second?
const base = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const CLIENTS = 50, seen = new Map();
(async () => {
  const { matches } = await (await fetch(base + "/api/matches")).json();
  const start = matches[0].seq;
  for (let i = 0; i < CLIENTS; i++) {
    const ws = new WebSocket(`${base.replace(/^http/, "ws")}/ws?matchId=demo&since=${start}`);
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.type === "ball") (seen.get(m.seq) || seen.set(m.seq, []).get(m.seq)).push(Date.now()); };
    ws.onerror = () => console.log("client error", i);
  }
  setTimeout(() => {
    const balls = [...seen.values()].slice(2, -1); // skip connect-time replay and the ball in flight
    const complete = balls.filter(t => t.length === CLIENTS).length;
    const spread = Math.max(0, ...balls.map(t => Math.max(...t) - Math.min(...t)));
    console.log(`balls: ${balls.length}, reached all ${CLIENTS}: ${complete}, worst gap between first and last client: ${spread} ms`);
    process.exit();
  }, 30000);
})();
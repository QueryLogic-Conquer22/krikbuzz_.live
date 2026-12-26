const test = require("node:test"), assert = require("node:assert"), { spawn } = require("child_process");
const sim = require("../cricket");
const URL_ = "http://localhost:3999";

test("overs count legal balls only and seq increases", () => {
  let b, legal = 0;
  for (let i = 0; i < 12; i++) { const n = sim.nextBall(b); assert.equal(n.seq, i + 1); if (!n.extra) legal++; b = n; }
  assert.equal(b.score.legal, legal);
});
test("prediction points", () => {
  assert.deepEqual([sim.points("0-5", 3), sim.points("6-10", 3), sim.points("11+", 3)], [10, 3, 0]);
});
test("API contract", async t => {
  const server = spawn("node", ["server.js"], { env: { ...process.env, PORT: 3999, MONGO_URI: "", GEMINI_API_KEY: "" } });
  t.after(() => server.kill());
  await new Promise(r => server.stdout.once("data", r));
  const post = (p, body, token) => fetch(URL_ + p, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
  assert.deepEqual(await (await fetch(URL_ + "/api/health")).json(), { status: "ok" });
  const { token } = await (await post("/api/auth/signup", { email: "a@b.co", password: "password123", name: "A" })).json();
  const p = { innings: 1, over: 2, bucket: "6-10" };
  assert.equal((await post("/api/matches/demo/predictions", p, token)).status, 201);
  assert.equal((await post("/api/matches/demo/predictions", p, token)).status, 409);
  assert.equal((await post("/api/matches/demo/chat", { text: "you idiot" }, token)).status, 422);
  assert.equal((await post("/api/matches/demo/simulate", { action: "wicket" }, token)).status, 403);
  const got = await new Promise(r => { const ws = new WebSocket("ws://localhost:3999/ws?matchId=demo&since=0"); ws.onmessage = e => { r(JSON.parse(e.data)); ws.close(); }; });
  assert.equal(got.seq, 1);
});

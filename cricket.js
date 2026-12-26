// Pure cricket rules: simulator, scoring and stats (easy to unit test)
const BUCKETS = ["0-5", "6-10", "11+"], OVERS = 20;
const BATTERS = [["Arjun", "Kabir", "Vihaan", "Reyansh", "Ishaan", "Dev", "Rohan", "Aman", "Yash", "Kunal", "Nikhil"],
                 ["Aditya", "Sameer", "Tarun", "Manav", "Harsh", "Varun", "Ritik", "Ankit", "Jatin", "Pranav", "Mohit"]];
const BOWLERS = [["Sahil", "Deepak", "Imran", "Gaurav", "Neeraj"], ["Faiz", "Lokesh", "Suraj", "Vikas", "Akash"]];
let wicketNext = false;
const overs = legal => `${Math.floor(legal / 6)}.${legal % 6}`;
const inningsOver = s => s.wickets >= 10 || s.legal >= OVERS * 6 || (s.target && s.runs >= s.target);

function nextBall(prev) {
  const fresh = !prev || inningsOver(prev.score);
  const newGame = !prev || (fresh && prev.innings === 2);
  const game = newGame ? (prev?.game || 0) + 1 : prev.game;
  const innings = newGame ? 1 : fresh ? 2 : prev.innings;
  const s = fresh ? { runs: 0, wickets: 0, legal: 0, target: innings === 2 ? prev.score.runs + 1 : null } : { ...prev.score };
  const r = Math.random();
  const extra = !wicketNext && r < 0.05 ? (r < 0.025 ? "wide" : "no ball") : null;
  const wicket = wicketNext || (!extra && r > 0.95);
  wicketNext = false;
  const runs = wicket ? 0 : [0, 0, 0, 1, 1, 1, 1, 2, 4, 6][Math.floor(Math.random() * 10)];
  const over = Math.floor(s.legal / 6) + 1, team = innings - 1;
  let strike = fresh ? [0, 1] : [...prev.strike];
  const batter = BATTERS[team][strike[0]], bowler = BOWLERS[1 - team][(over - 1) % 5];
  const total = runs + (extra ? 1 : 0);
  s.runs += total; if (wicket) s.wickets++; if (!extra) s.legal++;
  if (wicket) strike[0] = Math.min(s.wickets + 1, 10);
  else if (runs % 2) strike.reverse();
  const overDone = (!extra && s.legal % 6 === 0) || !!inningsOver(s);
  if (!extra && s.legal % 6 === 0) strike.reverse();
  const overRuns = (fresh || prev.overDone ? 0 : prev.overRuns) + total;
  s.overs = overs(s.legal); s.runRate = s.legal ? +(s.runs * 6 / s.legal).toFixed(2) : 0;
  return { type: "ball", seq: (prev?.seq || 0) + 1, game, innings, over, batter, bowler, runs, extra, wicket, overDone, overRuns, strike, score: s };
}
// the first over that has not started yet
function openOver(b) {
  if (!b) return { game: 1, innings: 1, over: 1 };
  if (!inningsOver(b.score)) return { game: b.game, innings: b.innings, over: b.over + 1 };
  return b.innings === 1 ? { game: b.game, innings: 2, over: 1 } : { game: b.game + 1, innings: 1, over: 1 };
}
const bucketOf = n => (n <= 5 ? 0 : n <= 10 ? 1 : 2);
const points = (bucket, runs) => [10, 3, 0][Math.abs(BUCKETS.indexOf(bucket) - bucketOf(runs))];
const plainLine = b => b.wicket ? `OUT! ${b.bowler} removes ${b.batter}.` : b.extra ? `${b.extra} from ${b.bowler}.` : `${b.bowler} to ${b.batter}, ${b.runs} run(s).`;

// three highlights of one innings, numbers straight from the balls
function highlights(balls) {
  const top = (key, val) => {
    const t = {}; for (const x of balls) t[x[key]] = (t[x[key]] || 0) + val(x);
    return Object.entries(t).sort((a, b) => b[1] - a[1])[0];
  };
  const [bat, runs] = top("batter", x => x.extra === "wide" ? 0 : x.runs);
  const [bowl, wk] = top("bowler", x => +x.wicket);
  const [over, most] = top("over", x => x.runs + (x.extra ? 1 : 0));
  return [`Top scorer: ${bat}, ${runs} runs`, `Best bowler: ${bowl}, ${wk} wicket(s)`, `Biggest over: over ${over}, ${most} runs`];
}
const TOPICS = ["score", "top_scorer", "top_wicket_taker", "run_rate", "target", "last_wicket"];
const WORDS = [/top scorer|most runs/i, /most wickets|best bowler|top wicket/i, /run ?rate/i, /target|need/i, /last wicket|who got out/i, /score/i];
const topicFor = q => ["top_scorer", "top_wicket_taker", "run_rate", "target", "last_wicket", "score"][WORDS.findIndex(w => w.test(q))];
function answer(topic, balls) {
  const b = balls[balls.length - 1];
  if (!b || !TOPICS.includes(topic)) return "I can't answer that from this match's data.";
  const best = (key, val) => {
    const t = {}; for (const x of balls) t[x[key]] = (t[x[key]] || 0) + val(x);
    return Object.entries(t).sort((p, q) => q[1] - p[1])[0];
  };
  const s = b.score;
  if (topic === "score") return `Innings ${b.innings}: ${s.runs}/${s.wickets} after ${s.overs} overs.`;
  if (topic === "run_rate") return `Current run rate is ${s.runRate}.`;
  if (topic === "target") return s.target ? `Target ${s.target}, ${Math.max(s.target - s.runs, 0)} more needed.` : "There is no target in the first innings.";
  if (topic === "top_scorer") { const [n, v] = best("batter", x => x.extra === "wide" ? 0 : x.runs); return `${n} is the top scorer in this match with ${v} runs.`; }
  if (topic === "top_wicket_taker") { const [n, v] = best("bowler", x => +x.wicket); return v ? `${n} has the most wickets: ${v}.` : "No wickets yet."; }
  const w = [...balls].reverse().find(x => x.wicket);
  return w ? `${w.batter} was out to ${w.bowler}.` : "No wickets yet.";
}
module.exports = { inningsOver, highlights, BUCKETS, TOPICS, nextBall, openOver, points, plainLine, topicFor, answer, forceWicket: () => (wicketNext = true) };

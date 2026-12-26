// MongoDB when MONGO_URI is set, otherwise memory (local runs and tests)
module.exports = async function makeStore(uri) {
  if (uri) {
    const { MongoClient } = require("mongodb");
    const d = (await new MongoClient(uri).connect()).db("krikbuzz");
    const clean = ({ _id, ...b }) => b;
    return {
      add: async (c, doc) => d.collection(c).insertOne({ ...doc }).then(() => true, e => { if (e.code === 11000) return false; throw e; }),
      one: (c, q) => d.collection(c).findOne(q),
      find: (c, q) => d.collection(c).find(q).toArray(),
      set: (c, id, v) => d.collection(c).updateOne({ _id: id }, { $set: v }),
      latest: async n => (await d.collection("balls").find().sort({ _id: -1 }).limit(n).toArray()).reverse().map(clean),
      range: async (a, b) => (await d.collection("balls").find({ _id: { $gt: a, $lt: b } }).sort({ _id: 1 }).toArray()).map(clean),
    };
  }
  const data = {}, col = c => (data[c] ??= new Map());
  const find = async (c, q) => [...col(c).values()].filter(d => Object.entries(q).every(([k, v]) => d[k] === v));
  return {
    add: async (c, doc) => col(c).has(doc._id) ? false : !!col(c).set(doc._id, doc),
    one: async (c, q) => (await find(c, q))[0] || null, find,
    set: async (c, id, v) => Object.assign(col(c).get(id), v),
    latest: async () => [], range: async () => [],
  };
};

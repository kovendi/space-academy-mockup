global.window = {};
require("../pages/mission/mission-logic.js");
require("../modules/storage/seed-missions.js");
require("../modules/storage/seed-knowledge.js");
const assert = require("node:assert/strict");
const L = window.missionLogic;
const S = window.SEED_MISSIONS;
const K = window.SEED_KNOWLEDGE;

// star slots: read / solved (>= 50%) / perfect, in any order
assert.deepEqual(L.starSlots({ best: null, questions: 5, unread: 0 }), [true, false, false]);
assert.deepEqual(L.starSlots({ best: null, questions: 5, unread: 2 }), [false, false, false]);
assert.deepEqual(L.starSlots({ best: 3, questions: 5, unread: 1 }), [false, true, false]);
assert.deepEqual(L.starSlots({ best: 2, questions: 5, unread: 0 }), [true, false, false]);
assert.deepEqual(L.starSlots({ best: 5, questions: 5, unread: 0 }), [true, true, true]);

// decorate: one profession at a time, the exam is the root of the tree
const own = (id) => S.quizzes.filter((q) => q.track === id);
const withArticles = (list) => list.map((q) => ({ ...q, articles: q.articles.map((id) => K.articles.find((a) => a.id === id)) }));
const levels = L.decorate(withArticles(own("pilot")));
assert.equal(levels.length, 2);
assert.equal(levels[0].exam, true);
assert.equal(levels[0].boss, true);
assert.equal(levels[0].state, "done");
assert.equal(levels[1].parentId, "m5");
assert.equal(levels[1].state, "done");
const freshPilot = L.decorate(own("pilot").map((q) => ({ ...q, articles: [], attempts: { ...q.attempts, used: 0 }, best: null })));
assert.deepEqual(freshPilot.map((q) => q.state), ["current", "locked"]);
assert.equal(freshPilot[1].lockReason, "parent");
assert.equal(freshPilot[1].parentTitle, "Pilóta alapvizsga");

// the programming profession: exam root, a fork, a chain
const code = L.decorate(withArticles(own("computer")));
assert.equal(code.length, 5);
assert.deepEqual(code.map((q) => q.id), ["m12", "m13", "m16", "m14", "m15"]);
assert.deepEqual(code.map((q) => q.state), ["done", "done", "current", "done", "open"]);
assert.equal(code[0].exam, true);
assert.equal(code[0].unread, 1);
assert.deepEqual(code[0].slots, [false, true, false]);
assert.deepEqual(code[1].slots, [true, true, true]);
assert.deepEqual(code[3].slots, [true, true, false]);
const sum = L.summary(code);
assert.equal(sum.done, 3);
assert.equal(sum.stars, 1 + 3 + 1 + 2 + 0);
assert.equal(sum.maxStars, 15);
assert.equal(sum.percent, 47);
assert.deepEqual(sum.missing, { read: 2, solved: 2, perfect: 4 });
assert.equal(sum.current.id, "m16");

// professions: tracks that have quizzes; saved > default > first
const pros = L.professions(K.tracks, S.quizzes);
assert.equal(pros.length, 7);
assert.equal(L.pickTrack(pros, "doctor", "computer"), "doctor");
assert.equal(L.pickTrack(pros, "nope", S.defaultTrack), "computer");
assert.equal(L.pickTrack(pros, null, null), "general");
assert.equal(L.pickTrack([], null, null), null);

// worlds: one profession = one world
const worlds = L.groupWorlds(K.tracks, code);
assert.equal(worlds.length, 1);
assert.equal(worlds[0].levels.length, 5);
assert.equal(worlds[0].complete, false);
assert.equal(worlds[0].percent, 47);
assert.equal(worlds[0].hasCurrent, true);

// layout: y decreases upwards (every level has its own row), the fork gets a second lane
const lay = L.layout(worlds);
const nodes = lay.items.filter((i) => i.kind === "node");
assert.equal(nodes.length, 5);
assert.equal(lay.items.filter((i) => i.kind === "banner").length, 1);
for (let i = 1; i < nodes.length; i += 1) assert.ok(nodes[i].y < nodes[i - 1].y);
assert.ok(nodes.every((n) => n.x >= 20 && n.x <= 80));
assert.equal(nodes[0].x, 50);
assert.ok(nodes[2].x > nodes[1].x, "the second branch sits to the right of the first");
assert.equal(nodes[3].parentId, "m13");

// many branches: the general profession fans out into four lanes
const general = L.decorate(withArticles(own("general")));
const gw = L.groupWorlds(K.tracks, general);
const glay = L.layout(gw).items.filter((i) => i.kind === "node");
assert.ok(general.length >= 10);
assert.equal(new Set(glay.map((n) => Math.round(n.x / 10))).size >= 4, true, "several columns used");
assert.ok(glay.every((n) => n.x >= 20 && n.x <= 80));
assert.equal(general.find((q) => q.id === "m20").lockReason, "parent");
assert.equal(general.find((q) => q.id === "m24").lockReason, "period");

// segments: one road per parent link, walked once the parent was played
const byId = Object.fromEntries(code.map((q) => [q.id, q]));
const segs = L.segments(nodes, byId);
assert.equal(segs.length, 4);
assert.equal(segs.filter((s) => s.walked).length, 4);

// fresh player: first quiz is current
const fresh = L.decorate(S.quizzes.map((q) => ({ ...q, attempts: { ...q.attempts, used: 0 }, best: null })));
assert.equal(fresh[0].state, "current");
assert.equal(L.summary(fresh).stars, fresh.filter((q) => !q.articles.length).length, "only the nothing-to-read stars are lit");
const freshCode = L.decorate(own("computer").map((q) => ({ ...q, attempts: { ...q.attempts, used: 0 }, best: null })));
assert.deepEqual(freshCode.map((q) => q.state), ["current", "locked", "locked", "locked", "locked"]);

console.log("mission-logic ok");

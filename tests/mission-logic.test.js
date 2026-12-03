global.window = {};
require("../pages/mission/mission-logic.js");
require("../modules/storage/seed-missions.js");
require("../modules/storage/seed-knowledge.js");
const assert = require("node:assert/strict");
const L = window.missionLogic;
const S = window.SEED_MISSIONS;
const K = window.SEED_KNOWLEDGE;

// stars thresholds
assert.equal(L.starsFor(null, 5), 0);
assert.equal(L.starsFor(5, 5), 3);
assert.equal(L.starsFor(4, 5), 2);
assert.equal(L.starsFor(3, 5), 1);
assert.equal(L.starsFor(2, 5), 0);
assert.equal(L.starsFor(2, 3), 1);

// decorate: one profession at a time
const own = (id) => S.quizzes.filter((q) => q.track === id);
const levels = L.decorate(own("pilot"));
assert.equal(levels.length, 2);
assert.equal(levels[0].level, 1);
assert.equal(levels[0].state, "done");
assert.equal(levels[0].stars, 1);
assert.equal(levels[0].canRetry, true);
assert.equal(levels[1].boss, true);
assert.equal(levels[1].state, "current");
assert.equal(levels.filter((q) => q.state === "current").length, 1);

// the programming profession: several levels, boss locked at the end
const code = L.decorate(own("computer"));
assert.equal(code.length, 5);
assert.deepEqual(code.map((q) => q.state), ["done", "done", "current", "open", "locked"]);
assert.equal(code[4].boss, true);
const sum = L.summary(code);
assert.equal(sum.done, 2);
assert.equal(sum.stars, 3 + 2);
assert.equal(sum.maxStars, 15);
assert.equal(sum.current.id, "m15");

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
assert.equal(worlds[0].hasCurrent, true);

// layout: y decreases upwards
const lay = L.layout(worlds);
const nodes = lay.items.filter((i) => i.kind === "node");
assert.equal(nodes.length, 5);
assert.equal(lay.items.filter((i) => i.kind === "banner").length, 1);
for (let i = 1; i < nodes.length; i += 1) assert.ok(nodes[i].y < nodes[i - 1].y);
assert.ok(nodes.every((n) => n.x >= 24 && n.x <= 76));

// segments: walked up to the current level
const byId = Object.fromEntries(code.map((q) => [q.id, q]));
const segs = L.segments(nodes, byId);
assert.equal(segs.length, 4);
assert.equal(segs.filter((s) => s.walked).length, 2);

// fresh player: first quiz is current
const fresh = L.decorate(S.quizzes.map((q) => ({ ...q, attempts: { ...q.attempts, used: 0 }, best: null })));
assert.equal(fresh[0].state, "current");
assert.equal(L.summary(fresh).stars, 0);

console.log("mission-logic ok");

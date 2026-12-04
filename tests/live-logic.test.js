global.window = {};
require("../modules/live/live.js");
require("../pages/mission/mission-logic.js");
require("../modules/storage/seed-missions.js");
require("../modules/storage/seed-live.js");
const assert = require("node:assert/strict");
const LM = window.liveModule;
const L = window.missionLogic;
const M = LM.MINUTE;

// phases of an event
const ev = { startsAt: 1000 * M, endsAt: 1045 * M, quizClosesAt: 1075 * M };
assert.equal(LM.phase(ev, 999 * M), "upcoming");
assert.equal(LM.phase(ev, 1000 * M), "live");
assert.equal(LM.phase(ev, 1045 * M), "quiz");
assert.equal(LM.phase(ev, 1075 * M), "ended");
assert.equal(LM.progress(ev, 1000 * M + 22.5 * M), 50);

// what is shared: a quiz, an article, or both
assert.deepEqual(LM.shares([{ type: "quiz" }]), { quiz: true, article: false });
assert.deepEqual(LM.shares([{ type: "article" }, { type: "quiz" }]), { quiz: true, article: true });

// countdown text
assert.equal(LM.clock(47 * M + 1), "47:01");
assert.equal(LM.clock(62 * M + 5000), "1:02:05");
assert.equal(LM.clock(-5), "00:00");
assert.equal(LM.minutesLeft(1), 1);
assert.equal(LM.minutesLeft(0), 0);

// quiz window
const win = { opensAt: 100, closesAt: 200 };
assert.equal(LM.windowPhase(win, 99), "upcoming");
assert.equal(LM.windowPhase(win, 100), "open");
assert.equal(LM.windowPhase(win, 200), "expired");

// withLive: independent of the professions, hangs off the open profession's entry exam
const noArticles = (list) => list.map((q) => ({ ...q, articles: [] }));
const live = { ...window.SEED_LIVE.quiz, articles: [], live: { eventId: "live1", opensAt: 100, closesAt: 200 } };
const all = noArticles(window.SEED_MISSIONS.quizzes).concat([live]);
const computer = L.withLive(all, "computer");
assert.equal(computer.filter((q) => q.live).length, 1);
const liveQuiz = computer.find((q) => q.live);
assert.equal(liveQuiz.after, "m12");
assert.equal(liveQuiz.track, "computer");
assert.equal(computer.indexOf(liveQuiz), computer.findIndex((q) => q.after === "m12" && !q.live) + 1);
assert.equal(L.withLive(all, "pilot").find((q) => q.live).after, "m5");
assert.equal(L.withLive(noArticles(window.SEED_MISSIONS.quizzes), "pilot").length, 2);

// decorate: states by time, no level number, no parent lock, never "current"
const stateAt = (now, patch = {}) => {
  const quizzes = L.withLive(all.map((q) => (q.live ? { ...q, ...patch } : q)), "computer");
  return L.decorate(quizzes, now).find((q) => q.live);
};
assert.equal(stateAt(50).state, "locked");
assert.equal(stateAt(50).lockReason, "live");
assert.equal(stateAt(150).state, "live");
assert.equal(stateAt(150).level, null);
assert.equal(stateAt(250).state, "expired");
assert.equal(stateAt(250).missed, true);
const played = { attempts: { max: 1, used: 1 }, best: 4 };
assert.equal(stateAt(150, played).state, "done");
assert.equal(stateAt(250, played).state, "expired");
assert.equal(stateAt(250, played).missed, false);
assert.equal(stateAt(150).boss, false);
assert.equal(stateAt(150).canRetry, false);

// the numbers of the normal levels do not move, and the live quiz is never "current"
const withLive = L.decorate(L.withLive(all, "computer"), 150);
const without = L.decorate(L.withLive(all.filter((q) => !q.live), "computer"), 150);
assert.deepEqual(withLive.filter((q) => !q.isLive).map((q) => [q.id, q.level, q.state]), without.map((q) => [q.id, q.level, q.state]));

// worlds: the live level is drawn but does not count towards the profession's progress
const tracks = [{ id: "computer", tone: 1, name: "x" }];
const worlds = L.groupWorlds(tracks, withLive);
assert.equal(worlds[0].levels.length, without.length + 1);
assert.equal(worlds[0].percent, L.groupWorlds(tracks, without)[0].percent);
assert.equal(L.layout(worlds).items.filter((i) => i.kind === "node").length, without.length + 1);
console.log("live-logic ok");

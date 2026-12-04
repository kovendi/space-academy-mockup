global.window = {};
require("../pages/profile/profile-logic.js");
require("../modules/storage/seed-profile.js");
const assert = require("node:assert/strict");
const L = window.profileLogic;

// E1 percent
assert.equal(L.percent(3, 5), 60);
assert.equal(L.percent(1, 3), 33);
assert.equal(L.percent(7, 0), 0);
assert.equal(L.percent(12, 10), 100);
assert.equal(L.percent(-2, 10), 0);
assert.equal(L.percent(0, 5), 0);

// professionState
assert.deepEqual(L.professionState(0), { stars: 0, next: 10, remaining: 10, percent: 0 });
assert.deepEqual(L.professionState(9), { stars: 0, next: 10, remaining: 1, percent: 90 });
assert.deepEqual(L.professionState(10), { stars: 1, next: 25, remaining: 15, percent: 0 });
assert.deepEqual(L.professionState(12), { stars: 1, next: 25, remaining: 13, percent: 13 });
assert.deepEqual(L.professionState(26), { stars: 2, next: 45, remaining: 19, percent: 5 });
assert.deepEqual(L.professionState(30), { stars: 2, next: 45, remaining: 15, percent: 25 });
assert.deepEqual(L.professionState(52), { stars: 3, next: 70, remaining: 18, percent: 28 });
assert.deepEqual(L.professionState(90), { stars: 5, next: null, remaining: 0, percent: 100 });
assert.deepEqual(L.professionState(120), { stars: 5, next: null, remaining: 0, percent: 100 });

// nextStar
const ns = L.nextStar(window.SEED_PROFILE.badges);
assert.equal(ns.id, "versatile");
assert.equal(ns.remaining, 1);
assert.equal(ns.percent, 83);
assert.equal(L.nextStar([]), null);
assert.equal(L.nextStar(window.SEED_PROFILE.badges.map((b) => ({ ...b, stars: 0, current: 0 }))), null);

// E3 trendOf (previous, current)
assert.deepEqual(L.trendOf(16, 14), { dir: "up", amount: 2 });
assert.deepEqual(L.trendOf(31, 31), { dir: "same", amount: 0 });
assert.deepEqual(L.trendOf(2, 3), { dir: "down", amount: 1 });
assert.deepEqual(L.trendOf(9, 7), { dir: "up", amount: 2 });

// E4 signed
assert.equal(L.signed(21), "+21");
assert.equal(L.signed(-3), "−3");
assert.equal(L.signed(0), "0");

// E5 strengthState (me, avg, top)
assert.equal(L.strengthState(82, 61, 90), "above");
assert.equal(L.strengthState(55, 58, 85), "below");
assert.equal(L.strengthState(90, 52, 90), "top");
assert.equal(L.strengthState(60, 60, 90), "level");
assert.equal(L.strengthState(95, 52, 90), "top");

// E6 streakDots (6-day run)
assert.deepEqual(
  L.streakDots({ current: 4, todayDone: false }),
  ["done", "done", "done", "done", "today-open", "future"]
);
assert.deepEqual(
  L.streakDots({ current: 2, todayDone: true }),
  ["done", "today-done", "future", "future", "future", "future"]
);
assert.deepEqual(
  L.streakDots({ current: 0, todayDone: false }),
  ["today-open", "future", "future", "future", "future", "future"]
);

// E8 streakState
assert.equal(L.streakState({ current: 4, todayDone: false }), "at-risk");
assert.equal(L.streakState({ current: 2, todayDone: true }), "done");
assert.equal(L.streakState({ current: 0, todayDone: false }), "empty");
assert.equal(L.streakState({ current: 6, todayDone: true }), "complete");

// E10 badgeState
assert.deepEqual(L.badgeState({ stars: 0, current: 0, target: 1 }), { state: "locked", remaining: 1, percent: 0 });
assert.deepEqual(L.badgeState({ stars: 3, current: 14, target: 20 }), { state: "progress", remaining: 6, percent: 70 });
assert.deepEqual(L.badgeState({ stars: 5, current: 5, target: 5 }), { state: "max", remaining: 0, percent: 100 });
assert.deepEqual(L.badgeState({ stars: 4, current: 860, target: 1000 }), { state: "progress", remaining: 140, percent: 86 });
assert.deepEqual(L.badgeState({ stars: 4, current: 12, target: 14 }), { state: "progress", remaining: 2, percent: 86 });
assert.deepEqual(L.badgeState({ stars: 1, current: 5, target: 3 }), { state: "progress", remaining: 0, percent: 100 });

// E11 formatPlace
assert.equal(L.formatPlace(14), "#14");

// E12 badgeSummary
assert.deepEqual(L.badgeSummary(window.SEED_PROFILE.badges), { earned: 11, total: 12 });
assert.deepEqual(
  L.badgeSummary(window.SEED_PROFILE.badges.map((b) => ({ ...b, stars: 0 }))),
  { earned: 0, total: 12 }
);

console.log("profile-logic: all tests passed");

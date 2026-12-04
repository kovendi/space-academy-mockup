global.window = {};
require("../pages/home/home-logic.js");
require("../modules/storage/seed-home.js");
require("../modules/storage/seed-profile.js");
const assert = require("node:assert/strict");
const L = window.homeLogic;
const H = window.SEED_HOME;
const P = window.SEED_PROFILE;

// E1 missionState seed
{
  const m = L.missionState(H.today.tasks);
  assert.equal(m.done, 1);
  assert.equal(m.total, 2);
  assert.equal(m.earnedPoints, 20);
  assert.equal(m.goalPoints, 70);
  assert.equal(m.percent, 50);
  assert.equal(m.allDone, false);
  assert.equal(m.next.id, "t2");
}

// E2 missionState all done
{
  const tasks = H.today.tasks.map((t) => ({ ...t, done: true }));
  const m = L.missionState(tasks);
  assert.equal(m.done, 2);
  assert.equal(m.percent, 100);
  assert.equal(m.allDone, true);
  assert.equal(m.next, null);
}

// E3 missionState empty
{
  const m = L.missionState([]);
  assert.equal(m.total, 0);
  assert.equal(m.percent, 0);
  assert.equal(m.allDone, false);
  assert.equal(m.next, null);
}

// E4 streakState
assert.equal(L.streakState({ current: 4, todayDone: false }), "at-risk");
assert.equal(L.streakState({ current: 2, todayDone: true }), "done");
assert.equal(L.streakState({ current: 0, todayDone: false }), "empty");
assert.equal(L.streakState({ current: 6, todayDone: true }), "complete");

// E4b streakAdvice: only streaks that still need today's activity, at-risk first
{
  const adv = L.streakAdvice(P.streak, H.articles, H.quizzes);
  assert.equal(adv.length, 1);
  assert.equal(adv[0].kind, "knowledge");
  assert.equal(adv[0].state, "at-risk");
  assert.equal(adv[0].remaining, 2);
  assert.equal(adv[0].target.id, "a1");
  const both = L.streakAdvice(
    { knowledge: { current: 0, todayDone: false }, quiz: { current: 3, todayDone: false } },
    H.articles,
    H.quizzes
  );
  assert.deepEqual(both.map((a) => a.kind), ["quiz", "knowledge"]);
  assert.equal(both[0].target.id, "q2");
  const none = L.streakAdvice({ knowledge: { current: 6, todayDone: true }, quiz: { current: 1, todayDone: true } }, H.articles, H.quizzes);
  assert.equal(none.length, 0);
}

// E5 resume / suggested
{
  const a1 = H.articles.find((a) => a.id === "a1");
  assert.equal(L.resumeArticle(H.articles).id, "a1");
  assert.equal(L.minutesLeft(a1), 4);
  const fresh = H.articles.map((a) => (a.id === "a1" ? { ...a, progress: 0 } : a));
  assert.equal(L.resumeArticle(fresh), null);
  assert.equal(L.suggestedArticle(H.articles).id, "a3");
}

// E6 quizRail
{
  const rail = L.quizRail(H.quizzes, H.articles);
  assert.deepEqual(rail.map((q) => q.id), ["q2", "q4", "q1", "q3"]);
  assert.deepEqual(rail.map((q) => q.state), ["ready", "ready", "locked", "locked"]);
}

// E7 chaseList seed
{
  const chase = L.chaseList(P.badges);
  assert.deepEqual(chase.map((b) => b.id), ["points", "flawless", "knowledge"]);
}

// E8 chaseList fresh
{
  const fresh = P.badges.map((b) => ({ ...b, current: 0 }));
  assert.deepEqual(L.chaseList(fresh), []);
}

// E9 percent
assert.equal(L.percent(5, 0), 0);
assert.equal(L.percent(150, 100), 100);
assert.equal(L.percent(1, 3), 33);
assert.equal(L.percent(-4, 10), 0);

// E10 rankOf
assert.equal(L.rankOf(P.ranks, "category_season"), 3);
assert.equal(L.rankOf(P.ranks, "nope"), null);

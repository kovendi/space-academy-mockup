global.window = {};
require("../pages/mission/mission-logic.js");
require("../pages/quiz/quiz-logic.js");
const assert = require("node:assert/strict");
const Q = window.quizLogic;

const quiz = { id: "x", questions: 5, points: 50, attempts: { max: 3, used: 0 }, best: null, stars: 1, slots: [true, false, false], unread: 0, triesLeft: 3 };
assert.equal(Q.pointsFor(quiz, 0), 0);
assert.equal(Q.pointsFor(quiz, 4), 40);
assert.equal(Q.pointsFor(quiz, 5), 50);
assert.equal(Q.pointsFor({ ...quiz, questions: 6 }, 6), 50);

assert.equal(Q.verdict(5, 5), "perfect");
assert.equal(Q.verdict(4, 5), "great");
assert.equal(Q.verdict(3, 5), "pass");
assert.equal(Q.verdict(2, 5), "fail");

const win = Q.summarize(quiz, [1, 1, 1, 1, 0].map((c) => ({ correct: !!c })));
assert.equal(win.correct, 4);
assert.equal(win.stars, 2);
assert.deepEqual(win.slots, [true, true, false]);
assert.deepEqual(win.newSlots, [1]);
assert.equal(win.earned, 40);
assert.equal(win.firstFinish, true);
assert.equal(win.triesLeft, 2);

// replay: only the improvement pays out
const replayed = { ...quiz, attempts: { max: 3, used: 1 }, best: 4, stars: 2, slots: [true, true, false], unread: 0, triesLeft: 2 };
assert.equal(Q.summarize(replayed, [1, 1, 1, 0, 0].map((c) => ({ correct: !!c }))).earned, 0);
const better = Q.summarize(replayed, [1, 1, 1, 1, 1].map((c) => ({ correct: !!c })));
assert.equal(better.earned, 10);
assert.equal(better.newBest, true);
assert.equal(better.flawless, true);
assert.deepEqual(better.newSlots, [2]);
// stars are never lost on a worse replay
assert.deepEqual(Q.summarize(replayed, [1, 0, 0, 0, 0].map((c) => ({ correct: !!c }))).slots, [true, true, false]);
// an unread article keeps the read star dark
assert.deepEqual(Q.summarize({ ...quiz, slots: [false, false, false], unread: 2 }, [1, 1, 1, 1, 1].map((c) => ({ correct: !!c }))).slots, [false, true, true]);

// a lost run earns no new star
const lost = Q.summarize(quiz, [1, 0, 0, 0, 0].map((c) => ({ correct: !!c })));
assert.equal(lost.verdict, "fail");
assert.deepEqual(lost.slots, [true, false, false]);
assert.deepEqual(lost.newSlots, []);

console.log("quiz-logic ok");

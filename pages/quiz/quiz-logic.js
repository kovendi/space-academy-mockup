// Classic script (not a module). Pure quiz logic (no DOM). window.quizLogic.
//
// Scoring: the right answers share quiz.points proportionally (all right = exactly quiz.points, no bonus;
// the flawless reward is the third star).
// Only an improvement over the best result banked so far pays out again, so replaying a
// quiz cannot farm points (the result is always the best attempt).

window.quizLogic = (function () {
  const PASS_SHARE = 0.5;
  const GREAT_SHARE = 0.8;
  const COMBO_FROM = 3;

  function pointsFor(quiz, correct) {
    if (correct <= 0) return 0;
    return Math.round((Math.min(correct, quiz.questions) * quiz.points) / quiz.questions);
  }

  // perfect | great | pass | fail
  function verdict(correct, total) {
    const share = total > 0 ? correct / total : 0;
    if (share >= 1) return "perfect";
    if (share >= GREAT_SHARE) return "great";
    if (share >= PASS_SHARE) return "pass";
    return "fail";
  }

  // The finished attempt against the quiz as it was before it started.
  // answers: [{ correct }] (unanswered questions are simply missing).
  function summarize(quiz, answers) {
    const correct = answers.filter((a) => a.correct).length;
    const total = quiz.questions;
    const hadPlayed = quiz.attempts.used > 0 && quiz.best !== null;
    const bank = hadPlayed ? pointsFor(quiz, quiz.best) : 0;
    const now = pointsFor(quiz, correct);
    // Stars are earned in any order and never lost: judged on the best result so far.
    const best = Math.max(hadPlayed ? quiz.best : 0, correct);
    const before = quiz.slots || [false, false, false];
    const slots = window.missionLogic.starSlots({ best, questions: total, unread: quiz.unread || 0 });
    const stars = slots.filter(Boolean).length;
    const flawless = correct === total;
    return {
      correct,
      total,
      verdict: verdict(correct, total),
      stars,
      slots,
      newSlots: slots.map((on, i) => (on && !before[i] ? i : -1)).filter((i) => i >= 0),
      unread: quiz.unread || 0,
      points: now,
      earned: Math.max(0, now - bank),
      newBest: !hadPlayed || correct > quiz.best,
      firstFinish: !hadPlayed,
      flawless,
      triesLeft: Math.max(0, quiz.triesLeft - 1),
    };
  }

  // The next playable level after `quiz` in the same profession (levels are decorated before the
  // play): a child that this play just opened first, then any other open level after it.
  function nextLevel(levels, quiz) {
    const index = levels.findIndex((q) => q.id === quiz.id);
    const playable = (q) => q.opensInDays === 0 && q.triesLeft > 0 && q.id !== quiz.id && q.state !== "locked" && q.state !== "expired";
    return levels.find((q) => q.parentId === quiz.id && playable(q))
      || levels.slice(index + 1).find((q) => q.state !== "locked" && q.state !== "expired" && q.triesLeft > 0)
      || null;
  }

  return { COMBO_FROM, pointsFor, verdict, summarize, nextLevel };
})();

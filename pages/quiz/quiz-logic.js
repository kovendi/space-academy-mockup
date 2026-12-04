// Classic script (not a module). Pure quiz logic (no DOM). window.quizLogic.
//
// Scoring: every right answer is worth quiz.points / questions, a flawless run adds a bonus.
// Only an improvement over the best result banked so far pays out again, so replaying a
// quiz cannot farm points (the result is always the best attempt).

window.quizLogic = (function () {
  const PERFECT_BONUS = 10;
  const PASS_SHARE = 0.5;
  const GREAT_SHARE = 0.8;
  const COMBO_FROM = 3;

  function pointsPerAnswer(quiz) {
    return Math.round(quiz.points / quiz.questions);
  }

  function pointsFor(quiz, correct) {
    if (correct <= 0) return 0;
    return correct * pointsPerAnswer(quiz) + (correct === quiz.questions ? PERFECT_BONUS : 0);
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
    const stars = window.missionLogic.starsFor(correct, total);
    const flawless = correct === total;
    return {
      correct,
      total,
      verdict: verdict(correct, total),
      stars,
      newStars: Math.max(0, stars - quiz.stars),
      points: now,
      bonus: flawless ? PERFECT_BONUS : 0,
      earned: Math.max(0, now - bank),
      newBest: !hadPlayed || correct > quiz.best,
      firstFinish: !hadPlayed,
      flawless,
      triesLeft: Math.max(0, quiz.triesLeft - 1),
      toNextStar: stars >= window.missionLogic.MAX_STARS ? 0 : starTarget(stars, total) - correct,
    };
  }

  // Correct answers needed for the next star after `stars` stars.
  function starTarget(stars, total) {
    const share = [PASS_SHARE, GREAT_SHARE, 1][Math.min(stars, 2)];
    return Math.ceil(total * share - 1e-9);
  }

  // The next playable level after `quiz` in the same profession (levels are decorated).
  function nextLevel(levels, quiz) {
    const index = levels.findIndex((q) => q.id === quiz.id);
    return levels.slice(index + 1).find((q) => q.state !== "locked" && q.triesLeft > 0) || null;
  }

  return { PERFECT_BONUS, COMBO_FROM, pointsPerAnswer, pointsFor, verdict, summarize, starTarget, nextLevel };
})();

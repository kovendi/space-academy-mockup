// Classic script (not a module). Pure home-dashboard logic (no DOM). window.homeLogic.

window.homeLogic = (function () {
  function percent(value, max) {
    if (max <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round((value / max) * 100)));
  }

  function missionState(tasks) {
    const list = tasks || [];
    const doneTasks = list.filter((t) => t.done);
    const earnedPoints = doneTasks.reduce((sum, t) => sum + t.reward, 0);
    const goalPoints = list.reduce((sum, t) => sum + t.reward, 0);
    const next = list.find((t) => !t.done) || null;
    return {
      done: doneTasks.length,
      total: list.length,
      earnedPoints,
      goalPoints,
      percent: percent(doneTasks.length, list.length),
      next,
      allDone: list.length > 0 && doneTasks.length === list.length,
    };
  }

  const STREAK_LENGTH = 6;

  // complete: full 6/6 run; done: today's activity counted; at-risk: run alive but today still open; empty: no run.
  function streakState(streak) {
    if (streak.current >= STREAK_LENGTH) return "complete";
    if (streak.todayDone) return "done";
    return streak.current > 0 ? "at-risk" : "empty";
  }

  // The streaks that still need today's activity, with what to do for each. Runs closest to finishing come first.
  function streakAdvice(streaks, articles, quizzes) {
    const rail = quizRail(quizzes, articles);
    return ["knowledge", "quiz"]
      .map((kind) => {
        const s = streaks[kind];
        const state = streakState(s);
        let target = null;
        if (kind === "knowledge") target = resumeArticle(articles) || suggestedArticle(articles);
        else target = rail.find((q) => q.state === "ready") || null;
        return { kind, state, current: s.current, remaining: STREAK_LENGTH - s.current, target };
      })
      .filter((a) => a.state === "at-risk" || a.state === "empty")
      .sort((a, b) => (a.state === b.state ? b.current - a.current : a.state === "at-risk" ? -1 : 1));
  }

  function resumeArticle(articles) {
    return (articles || []).find((a) => a.progress > 0 && !a.read) || null;
  }

  function minutesLeft(article) {
    return Math.ceil((article.minutes * (100 - article.progress)) / 100);
  }

  function suggestedArticle(articles) {
    return (articles || []).find((a) => !a.read && a.progress === 0) || null;
  }

  function quizRail(quizzes, articles) {
    const readIds = new Set((articles || []).filter((a) => a.read).map((a) => a.id));
    const all = (quizzes || []).map((q) => ({ ...q, state: readIds.has(q.articleId) ? "ready" : "locked" }));
    return all.filter((q) => q.state === "ready").concat(all.filter((q) => q.state === "locked"));
  }

  const CHASE_IDS = ["quiz_champion", "flawless", "knowledge", "persistent", "points"];

  function chaseList(badges, limit = 3) {
    return (badges || [])
      .filter((b) => CHASE_IDS.includes(b.id) && b.current > 0 && b.current < b.target)
      .map((b) => ({ ...b, remaining: b.target - b.current, percent: percent(b.current, b.target) }))
      .sort((a, b) => b.current / b.target - a.current / a.target)
      .slice(0, limit);
  }

  function rankOf(ranks, id) {
    const entry = (ranks || []).find((r) => r.id === id);
    return entry ? entry.place : null;
  }

  return { STREAK_LENGTH, percent, missionState, streakState, streakAdvice, resumeArticle, minutesLeft, suggestedArticle, quizRail, chaseList, rankOf };
})();

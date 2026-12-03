// Classic script (not a module). Pure profile logic, no DOM. Attaches window.profileLogic.

window.profileLogic = (function () {
  function percent(value, max) {
    if (max <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round((value / max) * 100)));
  }

  function formatPlace(n) {
    return "#" + n;
  }

  function trendOf(previous, current) {
    const d = previous - current;
    return { dir: d > 0 ? "up" : d < 0 ? "down" : "same", amount: Math.abs(d) };
  }

  function signed(n) {
    if (n > 0) return "+" + n;
    if (n < 0) return "−" + Math.abs(n);
    return "0";
  }

  function strengthState(me, avg, top) {
    if (me >= top) return "top";
    if (me > avg) return "above";
    if (me < avg) return "below";
    return "level";
  }

  function weekStrip(week, todayIndex) {
    return week.map((done, i) => {
      if (i < todayIndex) return done ? "done" : "missed";
      if (i === todayIndex) return done ? "today-done" : "today-open";
      return "future";
    });
  }

  function streakState(week, todayIndex) {
    return week[todayIndex] ? "done-today" : "open-today";
  }

  function weekdayIndex(position) {
    return (position + 1) % 7;
  }

  function badgeState(badge) {
    const state = badge.stars === 0 ? "locked" : badge.stars >= 5 ? "max" : "progress";
    const isMax = state === "max";
    return {
      state,
      remaining: isMax ? 0 : Math.max(0, badge.target - badge.current),
      percent: isMax ? 100 : percent(badge.current, badge.target),
    };
  }

  function badgeSummary(list) {
    return { earned: list.filter((b) => b.stars > 0).length, total: list.length };
  }

  const PROFESSION_THRESHOLDS = [10, 25, 45, 70, 90];

  function professionState(points) {
    const stars = PROFESSION_THRESHOLDS.filter((n) => points >= n).length;
    if (stars >= PROFESSION_THRESHOLDS.length) return { stars, next: null, remaining: 0, percent: 100 };
    const next = PROFESSION_THRESHOLDS[stars];
    const floor = stars === 0 ? 0 : PROFESSION_THRESHOLDS[stars - 1];
    return { stars, next, remaining: next - points, percent: percent(points - floor, next - floor) };
  }

  // The badge closest to its next star (highest current/target), or null when none is in progress.
  function nextStar(badges) {
    const open = (badges || []).filter((b) => b.current > 0 && b.current < b.target && b.stars < 5);
    if (!open.length) return null;
    const best = open.reduce((a, b) => (b.current / b.target > a.current / a.target ? b : a));
    return { ...best, remaining: best.target - best.current, percent: percent(best.current, best.target) };
  }

  return { percent, formatPlace, trendOf, signed, strengthState, weekStrip, streakState, weekdayIndex, badgeState, badgeSummary, professionState, nextStar };
})();

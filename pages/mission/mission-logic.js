// Classic script (not a module). Pure mission-map logic (no DOM). window.missionLogic.
//
// Turns the quiz list into map levels (state, stars, tries), groups them into worlds (tracks)
// and computes the geometry of the winding path. Pixel values here are layout geometry only.

window.missionLogic = (function () {
  const MAX_STARS = 3;
  // Share of correct answers needed for 3 / 2 / 1 stars (mock rule, see docs/mission-ui.md).
  const STAR_STEPS = [
    { min: 1, stars: 3 },
    { min: 0.8, stars: 2 },
    { min: 0.5, stars: 1 },
  ];

  const NODE_ROW = 112;
  const BANNER_ROW = 84;
  const PAD_BOTTOM = 40;
  const PAD_TOP = 56;
  const PATH_CENTER = 50;
  const PATH_SWING = 24;
  const PATH_WAVE = 1.4;

  function starsFor(best, total) {
    if (best === null || best === undefined || total <= 0) return 0;
    const share = best / total;
    const step = STAR_STEPS.find((s) => share >= s.min);
    return step ? step.stars : 0;
  }

  function baseState(quiz) {
    if (quiz.opensInDays > 0) return "locked";
    return quiz.attempts.used > 0 ? "done" : "open";
  }

  // Adds level number, state (locked | done | current | open), stars, tries left, boss flag.
  // The first open quiz that was never played is the "current" one (the recommended next step).
  function decorate(quizzes) {
    const list = (quizzes || []).map((quiz, index) => {
      const triesLeft = Math.max(0, quiz.attempts.max - quiz.attempts.used);
      const stars = starsFor(quiz.best, quiz.questions);
      return {
        ...quiz,
        level: index + 1,
        state: baseState(quiz),
        stars,
        triesLeft,
        boss: quiz.attempts.max === 1,
        canRetry: baseState(quiz) === "done" && triesLeft > 0 && stars < MAX_STARS,
      };
    });
    const current = list.find((q) => q.state === "open");
    if (current) current.state = "current";
    return list;
  }

  function groupWorlds(tracks, levels) {
    return (tracks || [])
      .map((track, index) => {
        const own = levels.filter((q) => q.track === track.id);
        const stars = own.reduce((sum, q) => sum + q.stars, 0);
        const done = own.filter((q) => q.state === "done").length;
        return {
          track,
          number: index + 1,
          levels: own,
          done,
          stars,
          maxStars: own.length * MAX_STARS,
          complete: own.length > 0 && done === own.length,
          hasCurrent: own.some((q) => q.state === "current"),
        };
      })
      .filter((w) => w.levels.length > 0)
      .map((w, index) => ({ ...w, number: index + 1 }));
  }

  // Professions the player can run levels in: the tracks that have at least one quiz.
  function professions(tracks, quizzes) {
    return (tracks || []).filter((track) => (quizzes || []).some((q) => q.track === track.id));
  }

  // The saved profession if it still exists, else the default, else the first one.
  function pickTrack(list, saved, fallback) {
    const has = (id) => list.some((p) => p.id === id);
    if (saved && has(saved)) return saved;
    if (fallback && has(fallback)) return fallback;
    return list.length ? list[0].id : null;
  }

  function summary(levels) {
    const list = levels || [];
    return {
      done: list.filter((q) => q.state === "done").length,
      total: list.length,
      stars: list.reduce((sum, q) => sum + q.stars, 0),
      maxStars: list.length * MAX_STARS,
      current: list.find((q) => q.state === "current") || null,
    };
  }

  function pathX(index) {
    return Math.round((PATH_CENTER + PATH_SWING * Math.sin(index * PATH_WAVE)) * 10) / 10;
  }

  // Positions for the map, which grows upwards: the first world sits at the bottom.
  // y is measured from the top of the map. A banner heads every world.
  function layout(worlds) {
    const items = [];
    let cursor = PAD_BOTTOM;
    let index = 0;
    worlds.forEach((world, worldIndex) => {
      items.push({ kind: "banner", worldIndex, fromBottom: cursor + BANNER_ROW / 2 });
      cursor += BANNER_ROW;
      world.levels.forEach((quiz) => {
        items.push({ kind: "node", id: quiz.id, worldIndex, x: pathX(index), fromBottom: cursor + NODE_ROW / 2 });
        cursor += NODE_ROW;
        index += 1;
      });
    });
    const height = cursor + PAD_TOP;
    return { height, items: items.map((item) => ({ ...item, y: height - item.fromBottom })) };
  }

  // SVG "d" for an S-curve between two points (vertical tangents).
  function curve(from, to) {
    const mid = (from.y + to.y) / 2;
    return `M ${from.x} ${from.y} C ${from.x} ${mid}, ${to.x} ${mid}, ${to.x} ${to.y}`;
  }

  // The path between consecutive nodes; "walked" up to and including the current level.
  function segments(nodes, levelsById) {
    const out = [];
    for (let i = 0; i < nodes.length - 1; i += 1) {
      const next = levelsById[nodes[i + 1].id].state;
      out.push({ from: nodes[i], to: nodes[i + 1], walked: next === "done" || next === "current" });
    }
    return out;
  }

  return { MAX_STARS, NODE_ROW, BANNER_ROW, starsFor, decorate, groupWorlds, professions, pickTrack, summary, pathX, layout, curve, segments };
})();

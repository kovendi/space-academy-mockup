// Classic script (not a module). Pure mission-map logic (no DOM). window.missionLogic.
//
// Turns the quiz list into map levels (state, stars, tries), groups them into worlds (tracks)
// and computes the geometry of the winding path. Pixel values here are layout geometry only.

window.missionLogic = (function () {
  const MAX_STARS = 3;
  // Every level has three star slots, earned in any order (see docs/mission-ui.md):
  //   0 read     = every related article is read (no article = nothing to read, so it counts)
  //   1 solved   = the quiz is solved (at least SOLVE_SHARE of the answers right)
  //   2 perfect  = the quiz is solved without a mistake
  const STAR_SLOTS = ["read", "solved", "perfect"];
  const SOLVE_SHARE = 0.5;

  const NODE_ROW = 112;
  const BANNER_ROW = 112;
  const PAD_BOTTOM = 40;
  const PAD_TOP = 56;
  const PATH_CENTER = 50;
  const PATH_SWING = 24;
  const PATH_WAVE = 1.4;

  // Related articles that are not read yet (articles are storage objects with a `read` flag).
  function unreadArticles(articles) {
    return (articles || []).filter((a) => !a || a.read !== true);
  }

  // Which of the three stars are lit: [read, solved, perfect]. `best` = best correct count so far.
  function starSlots({ best, questions, unread }) {
    const played = best !== null && best !== undefined && questions > 0;
    return [unread === 0, played && best / questions >= SOLVE_SHARE, played && best >= questions];
  }

  function baseState(quiz) {
    if (quiz.opensInDays > 0) return "locked";
    return quiz.attempts.used > 0 ? "done" : "open";
  }

  // Live quizzes (set up by an admin for a live event) are independent of the professions: they
  // hang off the entry exam of the open profession, whatever it is. They sit right after the
  // root's first child, so they open a lane of their own next to the main road.
  function withLive(quizzes, trackId) {
    const all = quizzes || [];
    const own = all.filter((q) => q.track === trackId);
    const live = all.filter((q) => q.live);
    if (!live.length) return own;
    const root = own.find((q) => !q.after);
    const list = own.slice();
    let at = list.length;
    if (root) {
      const first = list.findIndex((q) => q.after === root.id);
      at = (first >= 0 ? first : list.indexOf(root)) + 1;
    }
    live.forEach((q, i) => list.splice(at + i, 0, { ...q, track: trackId, after: root ? root.id : undefined }));
    return list;
  }

  // State of a live quiz from its window: "locked" (not open yet), "live" (open, not played),
  // "done" (played while open) or "expired" (closed: it stays on the map, grey, with the result).
  function liveState(quiz, now) {
    const phase = window.liveModule.windowPhase(quiz.live, now);
    if (phase === "upcoming") return { state: "locked", lockReason: "live" };
    if (phase === "expired") return { state: "expired", lockReason: null };
    return { state: quiz.attempts.used > 0 ? "done" : "live", lockReason: null };
  }

  // Adds level number, state (locked | done | current | open | live | expired), star slots, tries
  // left, boss flag. The levels form a tree: `after` = id of the parent level (none = the root,
  // the profession's entry exam). A level opens once its parent was played; the list lists parents
  // before children. lockReason: "period" (opens in N days) | "parent" (the parent was not played
  // yet) | "live" (the live quiz opens with its broadcast). A live quiz ignores its parent and has
  // no level number. The first open quiz that was never played is the "current" one (the
  // recommended next step); a live quiz is never "current", it has its own highlight.
  function decorate(quizzes, now = Date.now()) {
    const byId = {};
    let number = 0;
    const list = (quizzes || []).map((quiz) => {
      const triesLeft = Math.max(0, quiz.attempts.max - quiz.attempts.used);
      const unread = unreadArticles(quiz.articles).length;
      const slots = starSlots({ best: quiz.best, questions: quiz.questions, unread });
      const parent = quiz.after ? byId[quiz.after] : null;
      const parentOpen = !parent || parent.attempts.used > 0;
      const isLive = !!quiz.live;
      let state = baseState(quiz);
      let lockReason = state === "locked" ? "period" : null;
      if (isLive) {
        ({ state, lockReason } = liveState(quiz, now));
      } else if (!parentOpen && state !== "done") {
        state = "locked";
        lockReason = lockReason || "parent";
      }
      if (!isLive) number += 1;
      const stars = slots.filter(Boolean).length;
      const level = {
        ...quiz,
        level: isLive ? null : number,
        parentId: quiz.after || null,
        parentTitle: parent ? parent.title : null,
        state,
        lockReason,
        slots,
        unread,
        stars,
        triesLeft,
        isLive,
        missed: isLive && state === "expired" && quiz.attempts.used === 0,
        boss: !isLive && quiz.attempts.max === 1,
        exam: !quiz.after,
        canRetry: state === "done" && triesLeft > 0 && !slots[2],
      };
      byId[quiz.id] = level;
      return level;
    });
    const current = list.find((q) => q.state === "open");
    if (current) current.state = "current";
    return list;
  }

  function groupWorlds(tracks, levels) {
    return (tracks || [])
      .map((track, index) => {
        const drawn = levels.filter((q) => q.track === track.id);
        const own = drawn.filter((q) => !q.isLive);
        const stars = own.reduce((sum, q) => sum + q.stars, 0);
        const done = own.filter((q) => q.state === "done").length;
        const sum = summary(own);
        return {
          percent: sum.percent,
          missing: sum.missing,
          track,
          number: index + 1,
          levels: drawn,
          done,
          stars,
          maxStars: own.length * MAX_STARS,
          complete: own.length > 0 && done === own.length,
          hasCurrent: own.some((q) => q.state === "current"),
        };
      })
      .filter((w) => w.levels.some((q) => !q.isLive))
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

  // Progress of one profession: its percentage is the share of lit stars (3 per level), and
  // `missing` counts the dark star slots by kind, so the player sees what is left to perfect it.
  function summary(levels) {
    const list = levels || [];
    const stars = list.reduce((sum, q) => sum + q.stars, 0);
    const maxStars = list.length * MAX_STARS;
    return {
      done: list.filter((q) => q.state === "done").length,
      total: list.length,
      stars,
      maxStars,
      percent: maxStars ? Math.round((stars / maxStars) * 100) : 0,
      missing: {
        read: list.filter((q) => !q.slots[0]).length,
        solved: list.filter((q) => !q.slots[1]).length,
        perfect: list.filter((q) => !q.slots[2]).length,
      },
      unreadArticles: list.reduce((sum, q) => sum + q.unread, 0),
      current: list.find((q) => q.state === "current") || null,
    };
  }

  const SPREAD_BASE = 30;
  const SPREAD_PER_LANE = 7;
  const SPREAD_MAX = 44;
  const SWING_BRANCHED = 8;
  const SWING_MANY = 6;

  function pathX(index, lane, lanes) {
    const branched = lanes > 1;
    const spread = Math.min(SPREAD_MAX, SPREAD_BASE + Math.max(0, lanes - 2) * SPREAD_PER_LANE);
    const offset = branched ? (lane / (lanes - 1) - 0.5) * spread : 0;
    const swing = lanes > 2 ? SWING_MANY : branched ? SWING_BRANCHED : PATH_SWING;
    return Math.round((PATH_CENTER + offset + swing * Math.sin(index * PATH_WAVE)) * 10) / 10;
  }

  // Lane (column) of every level: the first child continues its parent's lane, every further
  // child opens a new lane. Returns { laneOf, lanes }.
  function assignLanes(levels) {
    const laneOf = {};
    const used = {};
    let lanes = 0;
    levels.forEach((q) => {
      if (!q.parentId || laneOf[q.parentId] === undefined) laneOf[q.id] = 0;
      else if (!used[q.parentId]) { laneOf[q.id] = laneOf[q.parentId]; used[q.parentId] = true; }
      else laneOf[q.id] = lanes;
      lanes = Math.max(lanes, laneOf[q.id] + 1);
    });
    return { laneOf, lanes };
  }

  // Positions for the map, which grows upwards: the first world sits at the bottom.
  // y is measured from the top of the map. A banner heads every world.
  function layout(worlds) {
    const items = [];
    let cursor = PAD_BOTTOM;
    let index = 0;
    worlds.forEach((world, worldIndex) => {
      const { laneOf, lanes } = assignLanes(world.levels);
      items.push({ kind: "banner", worldIndex, fromBottom: cursor + BANNER_ROW / 2 });
      cursor += BANNER_ROW;
      world.levels.forEach((quiz) => {
        const rootX = lanes > 1 && !quiz.parentId ? PATH_CENTER : pathX(index, laneOf[quiz.id], lanes);
        items.push({ kind: "node", id: quiz.id, parentId: quiz.parentId, worldIndex, x: rootX, fromBottom: cursor + NODE_ROW / 2 });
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

  // The road from every level to its parent; "walked" once the parent was played and the
  // level is reachable.
  function segments(nodes, levelsById) {
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    return nodes
      .filter((n) => n.parentId && byId[n.parentId])
      .map((n) => ({
        from: byId[n.parentId],
        to: n,
        walked: levelsById[n.parentId].state === "done" && levelsById[n.id].state !== "locked",
      }));
  }

  return { MAX_STARS, STAR_SLOTS, NODE_ROW, BANNER_ROW, unreadArticles, starSlots, withLive, liveState, decorate, groupWorlds, professions, pickTrack, summary, pathX, layout, curve, segments };
})();

// Classic script (not a module). Leaderboard data layer: extends window.storage with
// getLeaderboard(). Load it after storage.js, storage-crew.js, seed-crew.js,
// seed-profile.js and seed-leaderboard.js.
//
//   window.storage.getLeaderboard({ scope: "players" | "crews", period: "season" | "all", role: null | "<profession>" })
//   -> { scope, period, role, seasonName, daysLeft, roles: [..], entries: [...], me: {...} | null }
//
// entry: { id, kind: "player" | "crew", place, name, points, movement, isMe, ... }
//   player: avatar, crewName, strengths, seasonPoints, totalPoints
//   crew:   flag, subtitle, roster, avatars, memberCount, limit, seasonPoints, totalPoints
// me: { place, points, next: { name, gap, place } | null, lead: number | null } (the player or the
//     player's crew), null when the board has no entry of theirs (no crew, or a role without points).
(function () {
  const storage = window.storage;
  const localize = (value) => (window.SEED_EN ? window.SEED_EN.localize(value) : value);
  const board = () => window.SEED_LEADERBOARD || { season: { daysLeft: 0 }, extraPeople: [], movement: {} };
  const crewSeed = () => window.SEED_CREW || { people: [], crews: [], topics: [] };
  const ME = "me";

  function myPerson(profile) {
    const strengths = (profile.professions || [])
      .filter((p) => p.points > 0)
      .map((p) => ({ name: p.name, score: Math.min(100, p.points) }))
      .sort((a, b) => b.score - a.score);
    return {
      id: ME,
      nickname: profile.player.nickname,
      avatar: profile.player.avatar,
      seasonPoints: profile.player.seasonPoints,
      totalPoints: profile.player.totalPoints,
      strengths,
      isMe: true,
    };
  }

  function crewNameOf(personId, crews, myCrew) {
    if (personId === ME) return myCrew ? myCrew.name : "";
    const found = crews.find((c) => c.members.indexOf(personId) >= 0);
    return found ? found.name : "";
  }

  function playerEntries(period, role, profile, crews, myCrew) {
    const people = crewSeed().people.concat(board().extraPeople, [myPerson(profile)]);
    return people
      .map((p) => {
        const roleScore = role ? (p.strengths.find((s) => s.name === role) || { score: 0 }).score : null;
        return {
          id: p.id,
          kind: "player",
          name: p.nickname,
          avatar: p.avatar,
          crewName: crewNameOf(p.id, crews, myCrew),
          strengths: p.strengths,
          seasonPoints: p.seasonPoints,
          totalPoints: p.totalPoints,
          points: role ? roleScore : period === "season" ? p.seasonPoints : p.totalPoints,
          movement: board().movement[p.id] || 0,
          isMe: !!p.isMe,
        };
      })
      .filter((e) => !role || e.points > 0);
  }

  function crewEntries(period, myCrew) {
    const all = storage.getCrews().concat(myCrew ? [myCrew] : []);
    return all.map((c) => ({
      id: c.id,
      kind: "crew",
      name: c.name,
      flag: c.flag,
      subtitle: [c.school, c.className].filter(Boolean).join(" · "),
      roster: c.roster,
      avatars: c.roster.slice(0, 4).map((p) => p.avatar),
      memberCount: c.roster.length,
      limit: c.limit,
      seasonPoints: c.seasonPoints,
      totalPoints: c.totalPoints,
      points: period === "season" ? c.seasonPoints : c.totalPoints,
      movement: board().movement[c.id] || 0,
      isMe: !!myCrew && c.id === myCrew.id,
    }));
  }

  function standing(entries) {
    const mine = entries.find((e) => e.isMe);
    if (!mine) return null;
    const above = entries[mine.place - 2] || null;
    const below = entries[mine.place] || null;
    return {
      place: mine.place,
      points: mine.points,
      next: above ? { name: above.name, gap: above.points - mine.points, place: above.place, points: above.points } : null,
      lead: !above && below ? mine.points - below.points : null,
    };
  }

  function getLeaderboard({ scope = "players", period = "season", role = null, empty = false } = {}) {
    const profile = storage.getProfile({ fresh: empty });
    const myCrew = storage.getMyCrew();
    const crews = crewSeed().crews;
    const useRole = scope === "players" ? role : null;
    const raw = empty ? [] : scope === "crews" ? crewEntries(period, myCrew) : playerEntries(period, useRole, profile, crews, myCrew);
    const entries = raw.sort((a, b) => b.points - a.points).map((e, i) => Object.assign(e, { place: i + 1 }));
    return localize({
      scope,
      period,
      role: useRole,
      seasonName: profile.player.seasonName,
      daysLeft: board().season.daysLeft,
      roles: crewSeed().topics,
      entries,
      me: standing(entries),
    });
  }

  storage.getLeaderboard = getLeaderboard;
})();

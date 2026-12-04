// Classic script (not a module). Crew data layer: extends window.storage with the
// crew API. Load it after storage.js and seed-crew.js (and after the profile seed,
// the player appears in rosters). Static crews come from window.SEED_CREW, the user's
// own state (application, own crew, who joined) lives in the user's data under `crewState`.
//
//   status: "none" | "pending" (applied to crewId) | "member" | "leader"
//   own:    the crew the player founded: { id: "own", name, school, className, flag,
//           limit, leaderId, members: [personId], applicants: [personId], revealed, code }
//
// Pages call only the functions below, never getDb()/saveDb() directly.
(function () {
  const storage = window.storage;
  const OWN_ID = "own";
  const ME = "me";
  const WEEKLY_GOAL = 1000;
  const OWN_LIMIT = 12;
  const INVITE_BASE = "https://space.academy/i/";

  const localize = (value) => (window.SEED_EN ? window.SEED_EN.localize(value) : value);
  const seed = () => window.SEED_CREW || { people: [], crews: [], candidates: [] };

  function readState() {
    return storage.getUserData("crewState") || { status: "none", crewId: null, own: null, celebrate: null };
  }

  function writeState(state) {
    storage.setUserData("crewState", state);
    return state;
  }

  function update(changes) {
    return writeState(Object.assign({}, readState(), changes));
  }

  function mePerson() {
    // Raw seed on purpose: storage.getProfile() itself asks for the crew summary.
    const profile = window.SEED_PROFILE;
    const mine = storage.getCurrentUser();
    if (mine && mine.player) {
      // A registered player starts with no points and no strengths.
      return { id: ME, nickname: mine.player.nickname, avatar: mine.player.avatar, seasonPoints: 0, totalPoints: 0, strengths: [], isMe: true };
    }
    // Crew strengths are the professions; the player's score is the profession points.
    const strengths = (profile.professions || []).filter((s) => s.points > 0).map((s) => ({ name: s.name, score: Math.min(100, s.points) })).sort((a, b) => b.score - a.score);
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

  function personById(id) {
    if (id === ME) return mePerson();
    return seed().people.find((p) => p.id === id) || null;
  }

  // The professions where `strengths` beat everyone in the crew (a new strength for the team).
  function fitFor(strengths, teamStrengths) {
    return strengths
      .map((s) => {
        const team = teamStrengths.find((t) => t.name === s.name);
        return { name: s.name, score: s.score, teamBest: team ? team.score : 0 };
      })
      .filter((s) => s.score >= 70 && s.score > s.teamBest)
      .sort((a, b) => b.score - a.score);
  }

  function teamStrengths(roster) {
    return seed().topics
      .map((name) => {
        let best = null;
        roster.forEach((person) => {
          const found = person.strengths.find((s) => s.name === name);
          if (found && (!best || found.score > best.score)) best = { name, score: found.score, by: person };
        });
        return best || { name, score: 0, by: null };
      })
      .sort((a, b) => b.score - a.score);
  }

  function rawCrews() {
    const state = readState();
    const list = seed().crews.map((c) => Object.assign({}, c, { leaderId: c.members[0] }));
    if (state.own) list.push(Object.assign({ order: 0, weeklyPoints: null }, state.own));
    return list;
  }

  function isInCrew(crew, state) {
    return state.crewId === crew.id && (state.status === "member" || state.status === "leader");
  }

  function build(crew, state) {
    const ids = crew.members.slice();
    if (isInCrew(crew, state)) ids.unshift(ME);
    const roster = ids
      .map((id) => personById(id))
      .filter(Boolean)
      .map((p) => Object.assign({}, p, { isLeader: p.id === crew.leaderId }))
      .sort((a, b) => Number(b.isLeader) - Number(a.isLeader));
    const seasonPoints = roster.reduce((sum, p) => sum + p.seasonPoints, 0);
    const weeklyPoints = crew.weeklyPoints == null ? Math.round(seasonPoints * 0.15) : crew.weeklyPoints;
    const strengths = teamStrengths(roster);
    return Object.assign({}, crew, {
      roster,
      seasonPoints,
      totalPoints: roster.reduce((sum, p) => sum + p.totalPoints, 0),
      weeklyPoints,
      weeklyGoal: WEEKLY_GOAL,
      seatsFree: crew.limit - roster.length,
      teamStrengths: strengths,
      fit: fitFor(mePerson().strengths, strengths),
    });
  }

  function allCrews() {
    const state = readState();
    const built = rawCrews().map((c) => build(c, state));
    const ranked = built.slice().sort((a, b) => b.seasonPoints - a.seasonPoints);
    return built.map((c) => Object.assign(c, { rank: ranked.indexOf(ranked.find((r) => r.id === c.id)) + 1 }));
  }

  // ---- Reads -----------------------------------------------------------------------------

  function getCrews() {
    const state = readState();
    return localize(allCrews().filter((c) => c.id !== state.crewId));
  }

  function getCrew(id) {
    return localize(allCrews().find((c) => c.id === id) || null);
  }

  function getMyCrew() {
    const state = readState();
    return state.crewId ? getCrew(state.crewId) : null;
  }

  function getCrewState() {
    const state = readState();
    return { status: state.status, crewId: state.crewId, celebrate: state.celebrate || null };
  }

  function getApplicants() {
    const state = readState();
    if (state.status !== "leader" || !state.own) return [];
    const crew = build(Object.assign({ order: 0, weeklyPoints: null }, state.own), state);
    return localize(
      state.own.applicants.map((id) => personById(id)).filter(Boolean).map((p) => Object.assign({}, p, { fit: fitFor(p.strengths, crew.teamStrengths) })),
    );
  }

  function getInviteLink() {
    const state = readState();
    return INVITE_BASE + ((state.own && state.own.code) || "join");
  }

  // ---- Player actions ---------------------------------------------------------------------

  function applyToCrew(id) {
    update({ status: "pending", crewId: id, celebrate: null });
  }

  function withdrawApplication() {
    update({ status: "none", crewId: null });
  }

  // Mock: the leader accepted the player's application.
  function acceptMyApplication() {
    update({ status: "member", celebrate: "joined" });
  }

  function leaveCrew() {
    const state = readState();
    update({ status: "none", crewId: null, celebrate: null, own: state.status === "leader" ? null : state.own });
  }

  function createCrew({ name, school, className, flag }) {
    const code = (name.replace(/[^A-Za-z0-9]/g, "").toUpperCase() + "SPACEACADEMY").slice(0, 6) + Math.floor(Date.now() % 9973);
    const own = { id: OWN_ID, name, school, className, flag, limit: OWN_LIMIT, leaderId: ME, members: [], applicants: seed().candidates.slice(0, 1), revealed: 1, code };
    writeState({ status: "leader", crewId: OWN_ID, own, celebrate: "created" });
  }

  function updateCrew({ name, school, className, flag }) {
    const state = readState();
    if (!state.own) return;
    update({ own: Object.assign({}, state.own, { name, school, className, flag }) });
  }

  function takeCelebration() {
    const state = readState();
    if (state.celebrate) update({ celebrate: null });
    return state.celebrate || null;
  }

  // ---- Leader actions ---------------------------------------------------------------------

  function changeOwn(change) {
    const state = readState();
    if (!state.own) return;
    update({ own: Object.assign({}, state.own, change(state.own)) });
  }

  function acceptApplicant(id) {
    changeOwn((own) => ({ applicants: own.applicants.filter((a) => a !== id), members: own.members.concat(id) }));
  }

  function rejectApplicant(id) {
    changeOwn((own) => ({ applicants: own.applicants.filter((a) => a !== id) }));
  }

  // Mock: the next candidate sends an application. Returns false when nobody is left.
  function revealApplicant() {
    const state = readState();
    const own = state.own;
    const next = seed().candidates.find((id) => own.members.indexOf(id) < 0 && own.applicants.indexOf(id) < 0);
    if (!next) return false;
    changeOwn((current) => ({ applicants: current.applicants.concat(next) }));
    return true;
  }

  function removeMember(id) {
    changeOwn((own) => ({ members: own.members.filter((m) => m !== id) }));
  }

  function makeLeader(id) {
    changeOwn(() => ({ leaderId: id }));
    update({ status: "member" });
  }

  function newInviteCode() {
    changeOwn(() => ({ code: Math.random().toString(36).slice(2, 10).toUpperCase() }));
  }

  // Demo shortcut: ?crew=none|pending|member|leader on the crew page.
  function setCrewDemo(kind) {
    writeState({ status: "none", crewId: null, own: null, celebrate: null });
    if (kind === "pending") applyToCrew("c1");
    if (kind === "member") {
      applyToCrew("c1");
      acceptMyApplication();
    }
    if (kind === "leader") {
      createCrew({ name: "Csillagjárók", school: "", className: "", flag: { base: "sky", pattern: "split", emblem: "🚀" } });
      acceptApplicant(seed().candidates[0]);
      revealApplicant();
      revealApplicant();
    }
  }

  // The player's crew as the compact summary the profile and home show.
  function getCrewSummary() {
    const crew = getMyCrew();
    const state = readState();
    if (!crew || (state.status !== "member" && state.status !== "leader")) return null;
    return { name: crew.name, members: crew.roster.length, limit: crew.limit, rank: crew.rank, avatars: crew.roster.slice(0, 4).map((p) => p.avatar) };
  }

  Object.assign(storage, {
    setCrewDemo, getCrews, getCrew, getMyCrew, getCrewState, getApplicants, getInviteLink, getCrewSummary,
    applyToCrew, withdrawApplication, acceptMyApplication, leaveCrew, createCrew, updateCrew, takeCelebration,
    acceptApplicant, rejectApplicant, revealApplicant, removeMember, makeLeader, newInviteCode,
    getCrewOptions: () => ({ bases: seed().flagBases, patterns: seed().flagPatterns, emblems: seed().flagEmblems }),
  });
})();

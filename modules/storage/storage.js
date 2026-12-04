// Classic script (not a module) — pages are opened via file://, which blocks
// ES module imports, so this attaches its API to `window` instead.
//
// No backend — localStorage simulates a database.
// Single localStorage key holding one JSON object, one property per "table".
// Add per-entity helpers below as new tables are introduced; pages never call
// getDb()/saveDb() directly.
//
// Static mock reference data (read-only, never copied into localStorage) goes
// into seed-<area>.js files (window.SEED_<AREA> = {...}) loaded before this
// script, and is exposed through a getter below. Only user state (users,
// notifications, ...) lives in the db.
//
// Mock content language: seeds are written in the default language; if a
// window.SEED_EN dictionary (seed-en.js, optional) is loaded, every getter that
// returns seed content passes through localize() so English mode swaps the text.
window.storage = (function () {
  const DB_KEY = "appDb";
  // Separate from DB_KEY on purpose — it's ephemeral auth state (who's
  // currently logged in), not a "table" of app data.
  const SESSION_KEY = "appSession";
  // UI preference: the profession shown on the mission map.
  const MISSION_TRACK_KEY = "appMissionTrack";

  const DEMO_USER = { id: "demouser", username: "demo@example.com", password: "12345678", name: "Demo" };

  function defaultDb() {
    return { users: [{ ...DEMO_USER }] };
  }

  function getDb() {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const db = defaultDb();
      saveDb(db);
      return db;
    }
    return JSON.parse(raw);
  }

  function saveDb(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  // ---- Per-user progress ---------------------------------------------------------
  // Quiz results, article reads and crew state belong to the logged-in user: db.userData[userId][key].
  // Without a session (should not happen in the app) they fall back to a shared "guest" bucket.

  function userBucketId() {
    return localStorage.getItem(SESSION_KEY) || "guest";
  }

  function getUserData(key) {
    const bucket = (getDb().userData || {})[userBucketId()] || {};
    return bucket[key];
  }

  function setUserData(key, value) {
    const db = getDb();
    db.userData = db.userData || {};
    const id = userBucketId();
    db.userData[id] = db.userData[id] || {};
    if (value === undefined) delete db.userData[id][key];
    else db.userData[id][key] = value;
    saveDb(db);
  }

  // A registered player (finished profile) starts from zero; the seed demo user sees the full mock data.
  function startsFresh(options) {
    const me = getCurrentUser();
    return !!((options && options.fresh) || (me && me.player));
  }

  // ---- Users & session -------------------------------------------------------

  function getUsers() {
    return getDb().users;
  }

  function addUser(user) {
    const db = getDb();
    db.users.push(user);
    saveDb(db);
    return user;
  }

  function findUserByUsername(username) {
    return getUsers().find((user) => user.username === username) || null;
  }

  function findUserById(id) {
    return getUsers().find((user) => user.id === id) || null;
  }

  function updateUser(id, changes) {
    const db = getDb();
    const user = db.users.find((u) => u.id === id);
    if (!user) return null;
    Object.assign(user, changes);
    saveDb(db);
    return user;
  }

  function deleteUser(id) {
    const db = getDb();
    db.users = db.users.filter((u) => u.id !== id);
    saveDb(db);
  }

  function setCurrentUser(id) {
    localStorage.setItem(SESSION_KEY, id);
  }

  function getCurrentUser() {
    const id = localStorage.getItem(SESSION_KEY);
    return id ? findUserById(id) : null;
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  // ---- Registration / social / developer sign-in ------------------------------------
  // A user with a `player` record ({ nickname, category, avatar }) has a finished profile and
  // starts from the "fresh" profile seed (0 points); a Google user gets one after onboarding.

  const CATEGORY_LABELS = { student: "Diák", highschool: "Középiskolás", university: "Egyetemista", teacher: "Tanár", adult: "Felnőtt" };
  const GMAIL_WORDS = ["nova", "orbit", "kozmosz", "rakéta", "galaxis", "meteor", "kometa", "pulzar"].map((w) => w.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));

  function newId() {
    return "u" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  }

  function randomGmail() {
    const word = GMAIL_WORDS[Math.floor(Math.random() * GMAIL_WORDS.length)];
    return `${word}.${100 + Math.floor(Math.random() * 900)}.${Math.floor(Math.random() * 90 + 10)}@gmail.com`;
  }

  function buildPlayer({ nickname, category, avatar }) {
    return { nickname, category: CATEGORY_LABELS[category] || CATEGORY_LABELS.adult, categoryId: category, avatar };
  }

  function registerUser({ email, password, nickname, category, avatar, inviteCode }) {
    const user = { id: newId(), username: email, password, name: nickname, createdAt: Date.now(), inviteCode: inviteCode || "", player: buildPlayer({ nickname, category, avatar }) };
    return addUser(user);
  }

  // "Continue with Google" (mock): a random gmail address, no password, profile still to set up.
  function signInWithGoogle() {
    const email = randomGmail();
    return addUser({ id: newId(), username: email, password: "", name: email.split("@")[0], google: true, createdAt: Date.now(), player: null });
  }

  function completeProfile(id, profile) {
    return updateUser(id, { name: profile.nickname, inviteCode: profile.inviteCode || "", player: buildPlayer(profile) });
  }

  function isEmailTaken(email) {
    return !!findUserByUsername(email.trim().toLowerCase());
  }

  // ---- Login lock: from the 5th failed attempt the user waits 5, 10, 30, then 60 s ----

  const LOGIN_FREE_ATTEMPTS = 5;
  const LOGIN_LOCK_SECONDS = [5, 10, 30, 60];

  function getLoginLockSeconds() {
    const lock = getDb().loginLock;
    return lock && lock.until > Date.now() ? Math.ceil((lock.until - Date.now()) / 1000) : 0;
  }

  function registerLoginFailure() {
    const db = getDb();
    const failures = ((db.loginLock && db.loginLock.failures) || 0) + 1;
    const step = Math.min(failures - LOGIN_FREE_ATTEMPTS, LOGIN_LOCK_SECONDS.length - 1);
    const until = failures >= LOGIN_FREE_ATTEMPTS ? Date.now() + LOGIN_LOCK_SECONDS[step] * 1000 : 0;
    db.loginLock = { failures, until };
    saveDb(db);
    return getLoginLockSeconds();
  }

  function clearLoginFailures() {
    const db = getDb();
    delete db.loginLock;
    saveDb(db);
  }

  // ---- Notifications: { id, title, text, at, read }. First read seeds the demo entries. ----

  function getNotifications(userId) {
    const db = getDb();
    db.notifications = db.notifications || {};
    if (!db.notifications[userId]) {
      const owner = findUserById(userId);
      const seed = owner && owner.player ? [] : (window.SEED_CONTENT && window.SEED_CONTENT.notifications) || [];
      db.notifications[userId] = seed.map((n) => Object.assign({ read: false }, n));
      saveDb(db);
    }
    return db.notifications[userId].slice();
  }

  function saveNotifications(userId, list) {
    const db = getDb();
    db.notifications = db.notifications || {};
    db.notifications[userId] = list;
    saveDb(db);
  }

  function markNotificationRead(userId, id) {
    saveNotifications(
      userId,
      getNotifications(userId).map((n) => (n.id === id ? Object.assign({}, n, { read: true }) : n)),
    );
  }

  function markAllNotificationsRead(userId) {
    saveNotifications(
      userId,
      getNotifications(userId).map((n) => Object.assign({}, n, { read: true })),
    );
  }

  // ---- Seed content (read-only) ---------------------------------------------

  const localize = (value) => (window.SEED_EN ? window.SEED_EN.localize(value) : value);
  const content = () => window.SEED_CONTENT || {};

  function getCarouselItems() {
    return content().carousel || [];
  }

  function getFeedItems() {
    return content().feed || [];
  }

  // Daily mission: reading an article / finishing a quiz today ticks that task (userData.taskDay = { date, article, quiz }).
  function markTaskDone(kind) {
    const cur = getUserData("taskDay");
    const day = cur && cur.date === todayKey() ? cur : { date: todayKey() };
    if (day[kind]) return;
    day[kind] = true;
    setUserData("taskDay", day);
  }

  function withTaskProgress(tasks) {
    const day = getUserData("taskDay");
    const today = day && day.date === todayKey() ? day : {};
    return tasks.map((task) => ({ ...task, done: task.done || !!today[task.kind] }));
  }

  function getHome(options) {
    const fresh = startsFresh(options);
    const base = window.SEED_HOME || {};
    const seedTasks = (base.today && base.today.tasks) || [];
    if (!fresh) return { ...base, today: { ...base.today, tasks: withTaskProgress(seedTasks) } };
    return {
      ...base,
      today: { ...base.today, tasks: withTaskProgress(seedTasks.map((task) => ({ ...task, done: false }))) },
      articles: (base.articles || []).map((a) => ({ ...a, progress: 0, read: false })),
      rival: null,
      crewToday: 0,
    };
  }

  function getKnowledge(options) {
    const fresh = startsFresh(options);
    const base = window.SEED_KNOWLEDGE || {};
    if (!fresh) return base;
    return { ...base, articles: (base.articles || []).map((a) => ({ ...a, progress: 0, read: false })) };
  }

  // Mission map: quizzes in map order, the tracks (worlds) and the related articles resolved.
  function getMissions(options) {
    const fresh = startsFresh(options);
    const knowledge = getKnowledge({ fresh });
    const articles = knowledge.articles || [];
    const quizzes = ((window.SEED_MISSIONS && window.SEED_MISSIONS.quizzes) || []).map((q) => {
      const base = fresh ? { ...q, attempts: { ...q.attempts, used: 0 }, best: null } : q;
      const played = (getUserData("quizProgress") || {})[q.id];
      if (played) {
        base.attempts = { ...base.attempts, used: base.attempts.used + played.tries };
        base.best = Math.max(base.best || 0, played.best);
      }
      return { ...base, articles: q.articles.map((id) => articles.find((a) => a.id === id)).filter(Boolean) };
    });
    const defaultTrack = (window.SEED_MISSIONS && window.SEED_MISSIONS.defaultTrack) || null;
    return { tracks: knowledge.tracks || [], quizzes, defaultTrack };
  }

  // Streaks: finishing a quiz / reading an article today closes that kind's streak day. The flag
  // is stored per day (userData.streakDay = { date, knowledge, quiz }) and added on top of the seed run.
  const STREAK_LENGTH = 6;
  const todayKey = () => new Date().toISOString().slice(0, 10);

  function markStreakDay(kind) {
    const cur = getUserData("streakDay");
    const day = cur && cur.date === todayKey() ? cur : { date: todayKey() };
    if (day[kind]) return;
    day[kind] = true;
    setUserData("streakDay", day);
  }

  function hasStreakDay(kind) {
    const day = getUserData("streakDay");
    return !!(day && day.date === todayKey() && day[kind]);
  }

  function applyStreaks(base) {
    const day = getUserData("streakDay");
    if (!day || day.date !== todayKey() || !base.streak) return base;
    const streak = { ...base.streak };
    ["knowledge", "quiz"].forEach((kind) => {
      const s = streak[kind];
      if (!day[kind] || !s || s.todayDone) return;
      const current = Math.min(STREAK_LENGTH, s.current + 1);
      streak[kind] = { ...s, current, todayDone: true, completed: s.completed + (current === STREAK_LENGTH ? 1 : 0) };
    });
    return { ...base, streak };
  }

  // Quizzes finished in the app add their points and badge progress on top of the seed.
  function applyQuizProgress(base) {
    const played = Object.values(getUserData("quizProgress") || {});
    if (!played.length) return applyStreaks(base);
    base = applyStreaks(base);
    const points = played.reduce((sum, p) => sum + p.earned, 0);
    const bump = { quiz_champion: played.filter((p) => p.first).length, flawless: played.filter((p) => p.perfect).length };
    const player = { ...base.player, seasonPoints: base.player.seasonPoints + points, totalPoints: base.player.totalPoints + points };
    const badges = (base.badges || []).map((b) => (bump[b.id] ? { ...b, current: b.current + bump[b.id] } : b));
    return { ...base, player, badges };
  }

  function getProfile(options) {
    const fresh = startsFresh(options);
    const { fresh: freshData, ...base } = window.SEED_PROFILE || {};
    // The crew row follows the crew state (storage-crew.js) instead of the static seed.
    base.crew = window.storage && window.storage.getCrewSummary ? window.storage.getCrewSummary() : base.crew;
    const me = getCurrentUser();
    if (me && me.player) {
      // Registered players start from zero with their own nickname, category and avatar.
      const start = { ...base, ...freshData, crew: base.crew, player: { ...freshData.player, ...me.player }, badges: (base.badges || []).map((b) => ({ ...b, stars: 0, current: 0 })), professions: (base.professions || []).map((p) => ({ ...p, points: 0 })), specials: [] };
      return applyQuizProgress(start);
    }
    if (!fresh) return applyQuizProgress(base);
    return applyQuizProgress({
      ...base,
      ...freshData,
      badges: (base.badges || []).map((b) => ({ ...b, stars: 0, current: 0 })),
      professions: (base.professions || []).map((p) => ({ ...p, points: 0 })),
      specials: [],
    });
  }

  return {
    getDb,
    saveDb,
    getUserData,
    setUserData,
    markStreakDay,
    markTaskDone,
    hasStreakDay,
    startsFresh,
    getUsers,
    addUser,
    findUserByUsername,
    findUserById,
    updateUser,
    deleteUser,
    setCurrentUser,
    getCurrentUser,
    logout,
    registerUser,
    signInWithGoogle,
    completeProfile,
    isEmailTaken,
    getLoginLockSeconds,
    registerLoginFailure,
    clearLoginFailures,
    getNotifications: (userId) => localize(getNotifications(userId)),
    markNotificationRead,
    markAllNotificationsRead,
    getCarouselItems: () => localize(getCarouselItems()),
    getFeedItems: () => localize(getFeedItems()),
    getProfile: (options) => localize(getProfile(options)),
    getHome: (options) => localize(getHome(options)),
    getKnowledge: (options) => localize(getKnowledge(options)),
    getMissions: (options) => localize(getMissions(options)),
    getMissionTrack: () => localStorage.getItem(MISSION_TRACK_KEY),
    setMissionTrack: (id) => localStorage.setItem(MISSION_TRACK_KEY, id),
  };
})();

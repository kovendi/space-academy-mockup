// Classic script (not a module). Live event data layer: extends window.storage. Load it after
// storage.js, storage-article.js, storage-quiz.js, seed-live.js and modules/live/live.js.
//
//   storage.getLive()            the live event with absolute times, resolved content, the player's
//                                reminder / joined flags and the phase now; null when there is none
//   storage.setLiveReminder(id, on)   "remind me" before the broadcast starts
//   storage.joinLive(id)         the player joined the broadcast (attendance), returns true the first time
//   storage.getLiveScenario()    the demo scenario in use (upcoming | live | quiz | ended | off)
//
// storage.getMissions() gets the live quiz appended (quiz.live = { opensAt, closesAt, eventId },
// no track): the mission map hangs it off the open profession (missionLogic.withLive).
//
// Demo scenarios: ?live=<name> in the URL picks one and anchors the clock to "now", kept in the
// session so the countdown keeps running across pages. ?min=<n> sets the exact minute of the
// broadcast (n minutes since it started; negative = before the start), e.g. ?live=live&min=20.
// The player's flags live in the user data under `liveState[eventId] = { reminder, joinedAt }`.
(function () {
  const storage = window.storage;
  const localize = (value) => (window.SEED_EN ? window.SEED_EN.localize(value) : value);
  const seed = () => window.SEED_LIVE;
  const KEY = "liveScenario";
  const MINUTE = window.liveModule.MINUTE;

  // { name, anchor, min }: the scenario, the moment its offsets are measured from and the optional
  // minute override. ?min=<n> sets how many minutes ago the broadcast started (negative: it starts
  // in |n| minutes), so any moment of the event can be demoed.
  function scenario() {
    const names = Object.keys(seed().scenarios);
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("live");
    const rawMin = params.get("min");
    const fromMin = rawMin !== null && rawMin.trim() !== "" && isFinite(Number(rawMin)) ? Number(rawMin) : null;
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { saved = null; }
    const urlName = fromUrl && names.includes(fromUrl) ? fromUrl : null;
    const changed = (urlName && (!saved || saved.name !== urlName)) || (fromMin !== null && (!saved || saved.min !== fromMin));
    if (changed) {
      const name = urlName || (saved && names.includes(saved.name) ? saved.name : seed().defaultScenario);
      const cfg = seed().scenarios[name];
      const anchor = fromMin !== null && cfg
        ? Date.now() - (fromMin + cfg.startOffsetMin) * MINUTE
        : Date.now();
      saved = { name, anchor, min: fromMin };
      sessionStorage.setItem(KEY, JSON.stringify(saved));
    }
    if (!saved || !names.includes(saved.name)) {
      saved = { name: seed().defaultScenario, anchor: Date.now(), min: null };
      sessionStorage.setItem(KEY, JSON.stringify(saved));
    }
    return saved;
  }

  const flags = () => storage.getUserData("liveState") || {};

  function times(event, sc) {
    const cfg = seed().scenarios[sc.name];
    const startsAt = sc.anchor + cfg.startOffsetMin * MINUTE;
    const endsAt = startsAt + event.durationMin * MINUTE;
    return { startsAt, endsAt, quizClosesAt: endsAt + event.quizGraceMin * MINUTE };
  }

  // The live quiz as a map quiz: progress merged, articles resolved, its window attached.
  function liveQuiz(options, win) {
    const base = seed().quiz;
    const fresh = options && options.fresh;
    const played = fresh ? null : (storage.getUserData("quizProgress") || {})[base.id];
    const articles = storage.getKnowledge(options).articles || [];
    const quiz = {
      ...base,
      live: { eventId: seed().event.id, opensAt: win.startsAt, closesAt: win.quizClosesAt },
      attempts: { ...base.attempts, used: played ? played.tries : 0 },
      best: played ? played.best : null,
      articles: base.articles.map((id) => articles.find((a) => a.id === id)).filter(Boolean),
    };
    return localize(quiz);
  }

  function getLive(options) {
    const sc = scenario();
    if (!seed().scenarios[sc.name]) return null;
    const event = seed().event;
    const t = times(event, sc);
    const mine = flags()[event.id] || {};
    const hasQuiz = event.contents.some((c) => c.type === "quiz");
    const times2 = hasQuiz ? t : { ...t, quizClosesAt: t.endsAt };
    const quiz = hasQuiz ? liveQuiz(options, t) : null;
    const articles = storage.getKnowledge(options).articles || [];
    const contents = event.contents.map((c) => {
      if (c.type === "article") return { type: "article", article: articles.find((a) => a.id === c.articleId) || null };
      return { type: "quiz", quiz };
    }).filter((c) => (c.type === "quiz" ? c.quiz : c.article));
    return localize({
      id: event.id,
      title: event.title,
      topic: event.topic,
      summary: event.summary,
      host: event.host,
      durationMin: event.durationMin,
      quizGraceMin: event.quizGraceMin,
      ...times2,
      quiz,
      contents,
      reminder: !!mine.reminder,
      joinedAt: mine.joinedAt || null,
      scenario: sc.name,
    });
  }

  function setFlag(id, patch) {
    const all = flags();
    all[id] = { ...(all[id] || {}), ...patch };
    storage.setUserData("liveState", all);
  }

  function setLiveReminder(id, on) {
    setFlag(id, { reminder: !!on });
  }

  function joinLive(id) {
    if ((flags()[id] || {}).joinedAt) return false;
    setFlag(id, { joinedAt: Date.now() });
    return true;
  }

  const getMissionsBase = storage.getMissions;
  storage.getMissions = (options) => {
    const data = getMissionsBase(options);
    const sc = scenario();
    const hasQuiz = seed().event.contents.some((c) => c.type === "quiz");
    if (!seed().scenarios[sc.name] || !hasQuiz) return data;
    return { ...data, quizzes: [...data.quizzes, liveQuiz(options, times(seed().event, sc))] };
  };

  storage.getLive = getLive;
  storage.setLiveReminder = setLiveReminder;
  storage.joinLive = joinLive;
  storage.getLiveScenario = () => scenario().name;
})();

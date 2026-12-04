window.i18n.initI18n();
const t = window.i18n.t;
const content = document.getElementById("quiz-content");
const page = document.querySelector(".quiz-page");
const L = window.missionLogic;
const Q = window.quizLogic;
const MAP_URL = "../mission/mission.html";

const params = new URLSearchParams(window.location.search);
const quizId = params.get("id") || "m10";

// What the back arrow does depends on the phase: a running quiz asks first.
const state = { phase: "loading", play: null };

function fill(template, values) {
  return Object.keys(values).reduce((text, key) => text.replace(`{${key}}`, values[key]), template);
}

function goMap() {
  window.pageTransition.backTo(MAP_URL);
}

function askExit() {
  if (state.phase !== "playing" && state.phase !== "intro") {
    goMap();
    return;
  }
  if (state.play) state.play.pause();
  window.confirmDialogModule.showConfirmDialog({
    title: t("quiz.exit_title"),
    message: t("quiz.exit_message"),
    confirmLabel: t("quiz.exit_confirm"),
    cancelLabel: t("quiz.exit_cancel"),
    onConfirm: goMap,
    onCancel: () => { if (state.play) state.play.resume(); },
  });
}

document.getElementById("quiz-top-appbar").appendChild(window.topAppbarModule.renderTopAppbar({
  title: t("quiz.title"),
  largeTitle: false,
  hideBell: true,
  hideMenuButton: true,
  onBack: askExit,
}));

function show(node) {
  content.setAttribute("aria-busy", "false");
  content.replaceChildren(node);
  window.motion.fadeIn(node);
  document.getElementById("screen-content").scrollTo({ top: 0 });
}

function renderSkeleton() {
  const box = document.createElement("div");
  box.className = "quiz-play";
  box.setAttribute("aria-busy", "true");
  box.append(
    window.skeletonModule.renderSkeleton("quiz-skeleton-head"),
    window.skeletonModule.renderSkeleton("quiz-skeleton-question"),
    window.skeletonModule.renderSkeleton("quiz-skeleton-option"),
    window.skeletonModule.renderSkeleton("quiz-skeleton-option"),
    window.skeletonModule.renderSkeleton("quiz-skeleton-option"),
  );
  return box;
}

function renderMissing() {
  state.phase = "error";
  return window.stateViewModule.renderStateView({
    variant: "error",
    title: t("quiz.missing_title"),
    message: t("quiz.missing_message"),
    actionLabel: t("quiz.cta_map"),
    onAction: goMap,
  });
}

function renderError() {
  state.phase = "error";
  return window.stateViewModule.renderStateView({
    variant: "error",
    title: t("state.error_title"),
    message: t("state.error_message"),
    actionLabel: t("state.retry"),
    onAction: load,
  });
}

// ---- 3 - 2 - 1 - launch ------------------------------------------------------------------------

function renderIntro(quiz, onDone) {
  const box = document.createElement("div");
  box.className = "quiz-intro";
  const kicker = document.createElement("span");
  kicker.className = "quiz-intro-kicker";
  kicker.textContent = quiz.isLive ? t("live.quiz_kicker") : `${t("quiz.mission")} ${quiz.level}`;
  const title = document.createElement("h2");
  title.className = "quiz-intro-title";
  title.textContent = quiz.title;
  const meta = document.createElement("p");
  meta.className = "quiz-intro-meta";
  const parts = [fill(t("mission.questions"), { n: quiz.questions }), fill(t("mission.sheet_minutes"), { n: quiz.timeLimit })];
  if (quiz.timeLimit === 0) parts.pop();
  meta.textContent = parts.join(" · ");
  const ready = document.createElement("span");
  ready.className = "quiz-intro-ready";
  ready.textContent = t("quiz.ready");
  const count = document.createElement("span");
  count.className = "quiz-intro-count";
  count.setAttribute("aria-hidden", "true");
  box.append(kicker, title, meta, ready, count);

  const steps = ["3", "2", "1", t("quiz.go")];
  function step(i) {
    if (i >= steps.length) { onDone(); return; }
    count.textContent = steps[i];
    count.classList.toggle("quiz-intro-count--go", i === steps.length - 1);
    count.classList.remove("quiz-intro-count--tick");
    void count.offsetWidth;
    count.classList.add("quiz-intro-count--tick");
    if (getComputedStyle(count).animationName === "none") { step(i + 1); return; }
    count.addEventListener("animationend", () => step(i + 1), { once: true });
  }
  return { node: box, start: () => step(0) };
}

// ---- Play and result ---------------------------------------------------------------------------

function finish(data, quiz, levels, questions, answers, { timeUp, ms }) {
  state.phase = "result";
  state.play = null;
  const summary = Q.summarize(quiz, answers);
  const player = data.profile.player;
  const badges = [];
  const bump = (id) => {
    const badge = data.profile.badges.find((b) => b.id === id);
    if (badge) badges.push({ name: badge.name, icon: badge.icon, from: badge.current, to: badge.current + 1, target: badge.target });
  };
  if (summary.firstFinish) bump("quiz_champion");
  if (summary.flawless && summary.newBest) bump("flawless");
  window.storage.saveQuizResult(quiz.id, { correct: summary.correct, total: summary.total, earned: summary.earned, first: summary.firstFinish });
  window.storage.setQuizArrival({
    id: quiz.id,
    verdict: summary.verdict,
    newSlots: summary.newSlots,
    stars: summary.stars,
    earned: summary.earned,
    firstFinish: summary.firstFinish,
  });
  const result = window.quizSections.renderResult({
    quiz,
    summary,
    questions,
    answers,
    timeUp,
    ms,
    season: { from: player.seasonPoints, to: player.seasonPoints + summary.earned },
    badges,
    next: Q.nextLevel(levels, quiz),
    onRetry: load,
    onNext: () => window.location.replace(`quiz.html?id=${Q.nextLevel(levels, quiz).id}`),
    onMap: goMap,
    onArticles: () => {
      const target = quiz.articles.find((a) => !a.read) || quiz.articles[0];
      window.pageTransition.go("../article/article.html?id=" + encodeURIComponent(target.id) + "&from=mission");
    },
  });
  show(result.node);
  result.run();
}

function begin(data, quiz, levels) {
  const questions = window.storage.getQuizQuestions(quiz.id, quiz.questions);
  state.phase = "intro";
  const intro = renderIntro(quiz, () => {
    state.phase = "playing";
    const play = window.quizSections.renderPlay({
      quiz,
      questions,
      onFinish: (answers, info) => finish(data, quiz, levels, questions, answers, info),
    });
    state.play = play;
    show(play.node);
    play.start();
  });
  show(intro.node);
  intro.start();
}

function load() {
  state.phase = "loading";
  state.play = null;
  content.setAttribute("aria-busy", "true");
  content.replaceChildren(renderSkeleton());
  window.mockNetwork
    .request("quiz", () => ({
      missions: window.storage.getMissions({ fresh: window.mockNetwork.isEmptyMock() }),
      profile: window.storage.getProfile({ fresh: window.mockNetwork.isEmptyMock() }),
    }))
    .then((data) => {
      const raw = data.missions.quizzes.find((q) => q.id === quizId);
      if (!raw) { show(renderMissing()); return; }
      // A live quiz belongs to no profession: it opens on the map's current one.
      const professions = L.professions(data.missions.tracks, data.missions.quizzes);
      const trackId = raw.live ? L.pickTrack(professions, window.storage.getMissionTrack(), data.missions.defaultTrack) : raw.track;
      const levels = L.decorate(L.withLive(data.missions.quizzes, trackId));
      const quiz = levels.find((q) => q.id === quizId);
      if (quiz.state === "locked" || quiz.state === "expired" || quiz.triesLeft === 0) { show(renderMissing()); return; }
      const track = data.missions.tracks.find((tr) => tr.id === quiz.track);
      if (quiz.isLive) page.style.setProperty("--tone", "var(--color-live)");
      else if (track) page.style.setProperty("--tone", `var(--chart-${track.tone})`);
      begin(data, quiz, levels);
    })
    .catch(() => show(renderError()));
}

if (!window.storage.getCurrentUser()) {
  window.location.href = "../login/login.html";
} else {
  load();
}

if (!window.iphoneFrame.isRealMobileDevice()) {
  document.body.appendChild(window.iphoneFrame.renderIphoneFrame(document.getElementById("screen-content")));
  document.body.classList.add("has-iphone-frame");
}

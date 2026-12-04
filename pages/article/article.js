window.i18n.initI18n();
const t = window.i18n.t;
const content = document.getElementById("article-content");
const B = window.articleBody;
const params = new URLSearchParams(window.location.search);
const PARENTS = { home: "../home/home.html", mission: "../mission/mission.html", knowledge: "../knowledge/knowledge.html" };
const LIST_URL = PARENTS[params.get("from")] || PARENTS.knowledge;
const articleId = params.get("id") || "k2";

document.getElementById("article-top-appbar").appendChild(
  window.topAppbarModule.renderTopAppbar({
    title: t("article.title"),
    largeTitle: false,
    chip: true,
    onBack: () => window.pageTransition.backTo(LIST_URL),
  }),
);

function renderSkeleton() {
  const box = document.createElement("div");
  box.className = "article-flow";
  box.setAttribute("aria-busy", "true");
  box.append(window.skeletonModule.renderSkeleton("article-skeleton-head"), window.skeletonModule.renderSkeleton("article-skeleton-text"));
  return box;
}

function renderArticle(article) {
  const flow = document.createElement("div");
  flow.className = "article-flow";
  const header = B.renderHeader(article);
  const meta = header.querySelector(".article-meta");
  const reward = document.createElement("div");
  reward.className = "article-reward-slot";

  function showEarned(celebrate) {
    if (!meta.querySelector(".article-read-badge")) meta.appendChild(B.renderReadBadge(article.points));
    const earned = B.renderEarned(article, {
      celebrate,
      onAgain: () => header.scrollIntoView({ behavior: "smooth", block: "start" }),
      onList: () => window.pageTransition.backTo(LIST_URL),
    });
    reward.replaceChildren(earned);
    if (celebrate) window.motion.replay(earned, "is-celebrating");
  }

  function claim(button) {
    if (!window.storage.markArticleRead(article.id)) return;
    stopTracking();
    window.rewardBurst.play({ origin: button, label: t("article.reward").replace("{n}", article.points) });
    window.toastModule.showToast({ message: t("article.toast_earned").replace("{n}", article.points), icon: "check" });
    showEarned(true);
  }

  if (article.read) {
    showEarned(false);
    startRereadStreak(reward);
  } else {
    const min = window.storage.ARTICLE_MIN_SECONDS;
    const left = () => Math.max(0, min - window.storage.getArticleTime(article.id));
    const gate = B.renderClaim(article, claim, left(), min);
    reward.appendChild(gate.node);
    startTracking(article.id, () => gate.update(left()), left);
  }

  const text = document.createElement("article");
  text.className = "article-sheet";
  text.append(header, B.renderText(article));
  flow.append(text, reward);
  window.motion.stagger(flow);
  return flow;
}

// Re-reading an already read article banks no points, but a full minute of reading still keeps
// today's knowledge streak burning.
function startRereadStreak(origin) {
  if (window.storage.hasStreakDay("knowledge")) return;
  let seconds = 0;
  const min = window.storage.ARTICLE_MIN_SECONDS;
  stopTracking();
  tracker = setInterval(() => {
    if (document.hidden) return;
    seconds += TICK_MS / 1000;
    if (seconds < min) return;
    stopTracking();
    window.storage.markStreakDay("knowledge");
    window.rewardBurst.play({ origin, label: t("article.streak_reward") });
    window.toastModule.showToast({ message: t("article.streak_toast"), icon: "flame" });
  }, TICK_MS);
}

// Counts the seconds the page is open and visible; the storage turns a minute into "reading".
const TICK_MS = 1000;
let tracker = null;

// Ticks every second (visible tab only); the claim button unlocks once the minimum time is reached.
function startTracking(id, onTick, left) {
  stopTracking();
  if (left() === 0) return;
  tracker = setInterval(() => {
    if (document.hidden) return;
    window.storage.addArticleTime(id, TICK_MS / 1000);
    onTick();
    if (left() === 0) stopTracking();
  }, TICK_MS);
}

function stopTracking() {
  clearInterval(tracker);
  tracker = null;
}

function renderMissing() {
  return window.stateViewModule.renderStateView({
    title: t("article.not_found_title"),
    message: t("article.not_found_message"),
    actionLabel: t("article.not_found_action"),
    onAction: () => window.pageTransition.backTo(LIST_URL),
  });
}

function renderError() {
  return window.stateViewModule.renderStateView({
    variant: "error",
    title: t("state.error_title"),
    message: t("state.error_message"),
    actionLabel: t("state.retry"),
    onAction: load,
  });
}

function show(node) {
  content.setAttribute("aria-busy", "false");
  content.replaceChildren(node);
  window.motion.fadeIn(node);
}

function load() {
  content.setAttribute("aria-busy", "true");
  content.replaceChildren(renderSkeleton());
  window.mockNetwork
    .request("article", () => window.storage.getArticle(articleId))
    .then((article) => show(article ? renderArticle(article) : renderMissing()))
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

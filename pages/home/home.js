window.i18n.initI18n();
const t = window.i18n.t;
const content = document.getElementById("home-content");

document.getElementById("home-top-appbar").appendChild(
  window.topAppbarModule.renderTopAppbar({ title: t("home.title"), chip: true }),
);
document.getElementById("home-nav").appendChild(window.bottomNavModule.renderMainNav("home"));

// The backdrop video is as tall as the visible screen (not the whole scroll height).
const screenEl = document.getElementById("screen-content");
const homePage = document.querySelector(".home-page");
function syncScreenHeight() {
  homePage.style.setProperty("--home-screen-height", `${screenEl.clientHeight}px`);
}
new ResizeObserver(syncScreenHeight).observe(screenEl);
syncScreenHeight();

// --- Loading: skeletons that match the final layout, then the real content ----------------

function renderSkeleton() {
  const box = document.createElement("div");
  box.className = "home-feed";
  box.setAttribute("aria-busy", "true");
  box.append(
    window.skeletonModule.renderSkeleton("home-skeleton-hero"),
    window.skeletonModule.renderSkeleton("home-skeleton-card"),
    window.skeletonModule.renderSkeleton("home-skeleton-card"),
    window.skeletonModule.renderSkeleton("home-skeleton-card"),
  );
  return box;
}

function renderHome(data) {
  const s = window.homeSections;
  const feed = document.createElement("div");
  feed.className = "home-feed";
  const sections = [
    ["live", s.renderLive],
    ["streaks", s.renderStreaks],
    ["mission", s.renderMission],
    ["continue", s.renderContinue],
    ["quizzes", s.renderQuizzes],
    ["chase", s.renderChase],
    ["rival", s.renderRival],
    ["articles", s.renderArticles],
    ["crew", s.renderCrew],
  ];
  sections.forEach(([name, fn]) => {
    const node = fn(data);
    if (!node) return;
    node.classList.add(`home-area-${name}`);
    feed.appendChild(node);
  });
  window.motion.stagger(feed);
  return feed;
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
    .request("home", () => {
      const fresh = window.mockNetwork.isEmptyMock();
      return { home: window.storage.getHome({ fresh }), profile: window.storage.getProfile({ fresh }), live: window.storage.getLive({ fresh }) };
    })
    .then((data) => show(renderHome(data)))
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

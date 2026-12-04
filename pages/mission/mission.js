window.i18n.initI18n();
const t = window.i18n.t;
const content = document.getElementById("mission-content");
const L = window.missionLogic;

const appbar = window.topAppbarModule.renderTopAppbar({ title: t("mission.title"), chip: true });
document.getElementById("mission-top-appbar").appendChild(appbar);
document.getElementById("mission-nav").appendChild(window.bottomNavModule.renderMainNav("mission"));

// --- The sticky HUD sits right under the app bar, whatever its height is ----------------------

function trackAppbarHeight() {
  const bar = document.querySelector(".top-appbar");
  if (!bar) return;
  const page = document.querySelector(".mission-page");
  new ResizeObserver(() => page.style.setProperty("--mission-appbar-h", `${bar.offsetHeight}px`)).observe(bar);
}

// --- Loading: skeletons that match the final layout, then the real content --------------------

function renderSkeleton() {
  const box = document.createElement("div");
  box.className = "mission-feed";
  box.setAttribute("aria-busy", "true");
  box.append(
    window.skeletonModule.renderSkeleton("mission-skeleton-hud"),
    window.skeletonModule.renderSkeleton("mission-skeleton-map"),
  );
  return box;
}

// Levels, progress and the road belong to one profession at a time.
function buildModel(data, trackId) {
  const levels = L.decorate(L.withLive(data.missions.quizzes, trackId));
  const worlds = L.groupWorlds(data.missions.tracks, levels);
  // Live quizzes are drawn on the map but do not count towards the profession's progress.
  return { levels, worlds, layout: L.layout(worlds), summary: L.summary(levels.filter((q) => !q.isLive)), profile: data.profile };
}

// Where the page opens: an open live quiz first (it will not wait), else the next level.
function currentNode(feed) {
  return feed.querySelector(".mission-node--live") || feed.querySelector(".mission-node--current");
}

function jumpToCurrent(feed) {
  const node = currentNode(feed);
  if (!node) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  node.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
}

function renderMission(data, trackId) {
  const model = buildModel(data, trackId);
  const professions = L.professions(data.missions.tracks, data.missions.quizzes);
  const s = window.missionSections;
  const worldOf = (quiz) => model.worlds.find((w) => w.track.id === quiz.track);
  const feed = document.createElement("div");
  feed.className = "mission-feed";
  const top = document.createElement("div");
  top.className = "mission-top";
  top.append(
    s.renderSwitcher({ professions, activeId: trackId, onChange: (id) => selectTrack(data, id, top) }),
    s.renderHud({ summary: model.summary, streak: data.profile.streak.quiz, onJump: () => jumpToCurrent(feed) }),
  );
  feed.appendChild(top);
  feed.appendChild(s.renderMap({
    worlds: model.worlds,
    layout: model.layout,
    levels: model.levels,
    player: data.profile.player,
    onOpen: (quiz) => s.showQuizSheet(quiz, worldOf(quiz)),
  }));
  return feed;
}

function selectTrack(data, trackId, oldTop) {
  window.storage.setMissionTrack(trackId);
  const keepScroll = oldTop.querySelector(".chips").scrollLeft;
  const feed = renderMission(data, trackId);
  show(feed);
  feed.querySelector(".mission-top .chips").scrollLeft = keepScroll;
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

function show(node, resume = true) {
  content.setAttribute("aria-busy", "false");
  content.replaceChildren(node);
  window.motion.fadeIn(node);
  // Resume where the player is: the next mission lands in the middle of the screen
  // (again after layout settles, since fonts and the road can shift things).
  const current = currentNode(node);
  if (!current || !resume) return;
  current.scrollIntoView({ block: "center", behavior: "auto" });
  requestAnimationFrame(() => {
    current.scrollIntoView({ block: "center", behavior: "auto" });
    trackCurrent(node);
  });
}

// The jump button points towards the next mission while it is off screen.
let stopTracking = null;
function trackCurrent(feed) {
  if (stopTracking) stopTracking();
  const node = currentNode(feed);
  const jump = feed.querySelector(".mission-jump");
  if (!node || !jump) return;
  const update = () => {
    const rect = node.getBoundingClientRect();
    const hud = feed.querySelector(".mission-top").getBoundingClientRect();
    const screenBottom = document.getElementById("screen-content").getBoundingClientRect().bottom;
    const direction = rect.bottom < hud.bottom ? "up" : rect.top > screenBottom ? "down" : "here";
    window.missionSections.setJumpDirection(jump, direction);
  };
  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };
  document.addEventListener("scroll", onScroll, true);
  stopTracking = () => document.removeEventListener("scroll", onScroll, true);
  update();
}

function load() {
  content.setAttribute("aria-busy", "true");
  content.replaceChildren(renderSkeleton());
  window.mockNetwork
    .request("mission", () => {
      const fresh = window.mockNetwork.isEmptyMock();
      return { missions: window.storage.getMissions({ fresh }), profile: window.storage.getProfile({ fresh }) };
    })
    .then((data) => {
      const professions = L.professions(data.missions.tracks, data.missions.quizzes);
      const trackId = L.pickTrack(professions, window.storage.getMissionTrack(), data.missions.defaultTrack);
      const arrival = window.storage.takeQuizArrival();
      const arrivalTrack = arrival && data.missions.quizzes.find((q) => q.id === arrival.id);
      // A live quiz has no profession of its own: the map stays on the open one.
      const arrivalId = arrivalTrack && arrivalTrack.track ? arrivalTrack.track : trackId;
      const feed = renderMission(data, arrivalId);
      if (arrivalTrack && arrivalTrack.track) window.storage.setMissionTrack(arrivalTrack.track);
      const arrive = arrivalTrack ? window.missionSections.prepareArrival(feed, arrival) : null;
      show(feed, !arrive);
      if (arrive) arrive.run().then(() => trackCurrent(feed));
    })
    .catch(() => show(renderError()));
}

if (!window.storage.getCurrentUser()) {
  window.location.href = "../login/login.html";
} else {
  trackAppbarHeight();
  load();
}

if (!window.iphoneFrame.isRealMobileDevice()) {
  document.body.appendChild(window.iphoneFrame.renderIphoneFrame(document.getElementById("screen-content")));
  document.body.classList.add("has-iphone-frame");
}

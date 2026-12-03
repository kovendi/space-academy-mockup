window.i18n.initI18n();
const t = window.i18n.t;
const content = document.getElementById("profile-content");

document.getElementById("profile-top-appbar").appendChild(
  window.topAppbarModule.renderTopAppbar({ title: t("profile.title"), chip: true }),
);
document.getElementById("profile-nav").appendChild(window.bottomNavModule.renderMainNav(""));

// --- Loading: skeletons that match the final layout, then the real content ----------------

function renderSkeleton() {
  const box = document.createElement("div");
  box.className = "profile-feed";
  box.setAttribute("aria-busy", "true");
  box.append(
    window.skeletonModule.renderSkeleton("profile-skeleton-hero"),
    window.skeletonModule.renderSkeleton("profile-skeleton-card"),
    window.skeletonModule.renderSkeleton("profile-skeleton-card"),
    window.skeletonModule.renderSkeleton("profile-skeleton-card"),
  );
  return box;
}

function renderProfile(data) {
  const sections = window.profileSections;
  const feed = document.createElement("div");
  feed.className = "profile-feed";
  const areas = [
    ["hero", sections.renderHero],
    ["streak", sections.renderStreak],
    ["ranks", sections.renderRanks],
    ["professions", sections.renderProfessions],
    ["badges", sections.renderBadges],
    ["strengths", sections.renderStrengths],
    ["crew", sections.renderCrew],
    ["account", sections.renderAccount],
  ];
  areas.forEach(([name, render]) => {
    const node = render(data);
    if (!node) return;
    node.classList.add(`profile-area-${name}`);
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
    .request("profile", () => window.storage.getProfile({ fresh: window.mockNetwork.isEmptyMock() }))
    .then((data) => show(renderProfile(data)))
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

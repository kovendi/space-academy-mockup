// Leaderboard page controller: scope (players / crews), period (season / all time) and, for
// players, a role filter. Opens with ?scope=&period=&role= so other screens can deep-link.
window.i18n.initI18n();
const t = window.i18n.t;
const parts = window.crewParts;
const content = document.getElementById("leaderboard-content");
const CREWS_URL = "../crew/crew.html";

document.getElementById("leaderboard-top-appbar").appendChild(
  window.topAppbarModule.renderTopAppbar({ title: t("leaderboard.title"), chip: true, onBack: () => window.pageTransition.back() }),
);
document.getElementById("leaderboard-nav").appendChild(window.bottomNavModule.renderMainNav(""));

const goCrews = () => window.pageTransition.go(CREWS_URL);
const isEmpty = window.mockNetwork.isEmptyMock();

function renderSkeleton() {
  const box = document.createElement("div");
  box.className = "lb-feed";
  box.setAttribute("aria-busy", "true");
  box.append(
    window.skeletonModule.renderSkeleton("lb-skeleton-controls"),
    window.skeletonModule.renderSkeleton("lb-skeleton-podium"),
    window.skeletonModule.renderSkeleton("lb-skeleton-row"),
    window.skeletonModule.renderSkeleton("lb-skeleton-row"),
  );
  return box;
}

function segmented(items, activeId, ariaLabel, onChange) {
  return window.chipsModule.renderChips({ items, variant: "segmented", activeId, ariaLabel, onChange });
}

function renderInfo(data, count) {
  const info = document.createElement("p");
  info.className = "lb-info";
  info.appendChild(window.iconModule.renderIcon(data.period === "season" ? "clock" : "calendar"));
  let text;
  if (data.role) text = parts.fill(t("leaderboard.role_info"), { role: data.role });
  else if (data.period === "season") text = parts.fill(t("leaderboard.season_info"), { season: data.seasonName, n: data.daysLeft });
  else text = t("leaderboard.all_info");
  info.appendChild(parts.el("span", "lb-info-text", text));
  info.appendChild(parts.el("span", "lb-info-count", parts.fill(t(data.scope === "crews" ? "leaderboard.count_crews" : "leaderboard.count_players"), { n: count })));
  return info;
}

function renderBody(data) {
  const body = document.createElement("div");
  body.className = "lb-body";
  if (!data.entries.length) {
    body.appendChild(window.stateViewModule.renderStateView({ title: t("leaderboard.empty_title"), message: t("leaderboard.empty_message") }));
    return body;
  }
  const open = (entry) => window.leaderboardSheet.show(entry, goCrews);
  body.appendChild(renderInfo(data, data.entries.length));
  body.appendChild(window.leaderboardPodium.renderStanding(data, goCrews));
  const podium = window.leaderboardPodium.renderPodium(data.entries, open);
  if (podium) body.appendChild(podium);
  const list = window.leaderboardList.renderList(data.entries, open);
  if (list) body.appendChild(list);
  return body;
}

function renderPage(first) {
  const state = window.leaderboardLogic.readState(window.location.search, first.roles);
  const feed = document.createElement("div");
  feed.className = "lb-feed";
  let body = document.createElement("div");
  const roles = document.createElement("div");
  roles.className = "lb-roles";

  function refresh() {
    const data = window.storage.getLeaderboard(Object.assign({ empty: isEmpty }, state));
    const next = renderBody(data);
    body.replaceWith(next);
    body = next;
    roles.hidden = state.scope !== "players";
    window.motion.replay(next, "lb-swap");
  }

  const scope = segmented(
    [{ id: "players", icon: "profile", label: t("leaderboard.scope_players") }, { id: "crews", icon: "users", label: t("leaderboard.scope_crews") }],
    state.scope,
    t("leaderboard.scope_label"),
    (id) => { state.scope = id; refresh(); },
  );
  // Secondary control: plain text tabs, so the scope switch stays the primary one.
  const period = window.chipsModule.renderChips({
    items: [{ id: "season", icon: "flame", label: t("leaderboard.period_season") }, { id: "all", icon: "trophy", label: t("leaderboard.period_all") }],
    variant: "chips",
    activeId: state.period,
    ariaLabel: t("leaderboard.period_label"),
    onChange: (id) => { state.period = id; refresh(); },
  });
  period.classList.add("lb-period");
  const roleItems = [{ id: "all", label: t("leaderboard.role_all") }].concat(first.roles.map((r) => ({ id: r, label: r })));
  roles.appendChild(
    window.chipsModule.renderChips({
      items: roleItems,
      variant: "chips",
      activeId: state.role || "all",
      ariaLabel: t("leaderboard.role_label"),
      onChange: (id) => { state.role = id === "all" ? null : id; refresh(); },
    }),
  );
  feed.append(scope, period, roles, body);
  refresh();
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
    .request("leaderboard", () => window.storage.getLeaderboard({ empty: isEmpty }))
    .then((first) => show(renderPage(first)))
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

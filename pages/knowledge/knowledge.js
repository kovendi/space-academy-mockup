window.i18n.initI18n();
const t = window.i18n.t;
const content = document.getElementById("knowledge-content");

document.getElementById("knowledge-top-appbar").appendChild(
  window.topAppbarModule.renderTopAppbar({ title: t("knowledge.title"), chip: true }),
);
document.getElementById("knowledge-nav").appendChild(window.bottomNavModule.renderMainNav("knowledge"));

// --- Loading: skeletons that match the final layout, then the real content ----------------

function renderSkeleton() {
  const box = document.createElement("div");
  box.className = "kn-feed";
  box.setAttribute("aria-busy", "true");
  box.append(
    window.skeletonModule.renderSkeleton("kn-skeleton-hero"),
    window.skeletonModule.renderSkeleton("kn-skeleton-card"),
    window.skeletonModule.renderSkeleton("kn-skeleton-card"),
    window.skeletonModule.renderSkeleton("kn-skeleton-card"),
  );
  return box;
}

function renderKnowledge(data) {
  const s = window.knowledgeSections;
  const feed = document.createElement("div");
  feed.className = "kn-feed";
  let activeTopic = null;
  let topics = null;
  let list = null;

  function pickTopic(id) {
    activeTopic = id === activeTopic ? null : id;
    topics.setActive(activeTopic);
    list.update({ topic: activeTopic });
    if (activeTopic) list.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetAll() {
    activeTopic = null;
    topics.setActive(null);
    const fresh = s.renderList(data, listOptions);
    list.replaceWith(fresh);
    list = fresh;
  }

  const listOptions = { onClearTopic: () => pickTopic(activeTopic), onReset: resetAll };
  topics = s.renderTopics(data, pickTopic);
  list = s.renderList(data, listOptions);
  [s.renderHero(data), s.renderContinue(data), s.renderNew(data), topics, list].forEach((node) => {
    if (node) feed.appendChild(node);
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
    .request("knowledge", () => ({ knowledge: window.storage.getKnowledge({ fresh: window.mockNetwork.isEmptyMock() }) }))
    .then((data) => show(renderKnowledge(data)))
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

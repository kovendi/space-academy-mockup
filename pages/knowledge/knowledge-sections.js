// Knowledge base sections above the list: hero (progress), "continue" cards,
// "new" tiles and the topic picker. Adds window.knowledgeSections.renderHero /
// renderContinue / renderNew / renderTopics; each returns an element or null.
// Shared helpers live in window.knowledgeSections.util.

window.knowledgeSections = window.knowledgeSections || {};

(function () {
  const t = window.i18n.t;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function soon() {
    window.toastModule.showToast({ message: t("knowledge.coming_soon"), icon: "info" });
  }

  function openArticle(article) {
    window.pageTransition.go("../article/article.html?id=" + encodeURIComponent(article.id) + "&from=knowledge");
  }

  function format(key, values) {
    return Object.keys(values).reduce((text, name) => text.replace("{" + name + "}", values[name]), t(key));
  }

  function lookup(data) {
    const topics = {};
    const tracks = {};
    data.knowledge.topics.forEach((x) => (topics[x.id] = x));
    data.knowledge.tracks.forEach((x) => (tracks[x.id] = x));
    return { topics, tracks };
  }

  function cover(topic, size) {
    const node = el("span", "kn-cover kn-cover--" + topic.cover + " kn-cover--" + size, topic.emoji);
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  function trackTag(track) {
    return el("span", "kn-tag kn-tone-" + track.tone, track.name);
  }

  function section(titleKey, className) {
    const root = el("section", "kn-section " + className);
    root.appendChild(el("h2", "kn-section-title", t(titleKey)));
    return root;
  }

  window.knowledgeSections.util = { el, soon, openArticle, format, lookup, cover, trackTag };

  // --- Hero: overall reading progress -------------------------------------------------------

  window.knowledgeSections.renderHero = function (data) {
    const stats = window.knowledgeLogic.stats(data.knowledge.articles);
    const hero = el("section", "kn-hero");

    const left = stats.total - stats.read;
    const hintKey = stats.read === 0 ? "knowledge.hero_start" : left === 0 ? "knowledge.hero_done" : "knowledge.hero_next";
    const bar = window.progressBarModule.renderProgressBar({
      label: format("knowledge.hero_progress", { r: stats.read, n: stats.total }),
      valueText: stats.percent + "%",
      percent: stats.percent,
      layout: "stacked",
      color: "accent",
    });
    const head = el("div", "kn-hero-head");
    head.append(el("p", "kn-hero-title", t("knowledge.hero_title")));
    if (stats.points > 0) head.appendChild(el("span", "kn-chip", format("knowledge.hero_points", { n: stats.points })));
    hero.append(head, bar, el("p", "kn-hint", format(hintKey, { n: left })));
    return hero;
  };

  // --- Continue: half-read articles ---------------------------------------------------------

  function renderContinueCard(article, maps) {
    const card = el("button", "kn-continue-card");
    card.type = "button";
    card.setAttribute("role", "listitem");
    const top = el("span", "kn-continue-top");
    const text = el("span", "kn-continue-text");
    text.append(trackTag(maps.tracks[article.track]), el("span", "kn-card-title", article.title));
    top.append(cover(maps.topics[article.topic], "row"), text);
    const bar = window.progressBarModule.renderProgressBar({
      label: format("knowledge.continue_left", { n: window.knowledgeLogic.minutesLeft(article) }),
      valueText: format("knowledge.state_progress", { n: article.progress }),
      percent: article.progress,
      layout: "stacked",
      color: "primary",
    });
    const cta = el("span", "kn-continue-cta", t("knowledge.continue_cta"));
    cta.appendChild(window.iconModule.renderIcon("chevron-right"));
    card.append(top, bar, cta);
    card.addEventListener("click", () => openArticle(article));
    return card;
  }

  window.knowledgeSections.renderContinue = function (data) {
    const list = window.knowledgeLogic.continueList(data.knowledge.articles);
    if (!list.length) return null;
    const maps = lookup(data);
    const root = section("knowledge.continue_title", "kn-area-continue");
    const rail = el("div", "kn-rail kn-rail--continue");
    rail.setAttribute("role", "list");
    list.forEach((article) => rail.appendChild(renderContinueCard(article, maps)));
    root.appendChild(rail);
    return root;
  };

  // --- New: highlighted fresh articles ------------------------------------------------------

  function renderNewTile(article, maps) {
    const tile = el("button", "kn-new-tile");
    tile.type = "button";
    tile.setAttribute("role", "listitem");
    const art = cover(maps.topics[article.topic], "tile");
    art.appendChild(el("span", "kn-new-pill", t("knowledge.new_pill")));
    const meta = el("span", "kn-new-meta");
    meta.append(
      el("span", "", format("knowledge.minutes", { m: article.minutes })),
      el("span", "kn-points", format("knowledge.points", { n: article.points }))
    );
    tile.append(art, trackTag(maps.tracks[article.track]), el("span", "kn-card-title", article.title), meta);
    tile.addEventListener("click", () => openArticle(article));
    return tile;
  }

  window.knowledgeSections.renderNew = function (data) {
    const list = window.knowledgeLogic.newList(data.knowledge.articles);
    if (!list.length) return null;
    const maps = lookup(data);
    const root = section("knowledge.new_title", "kn-area-new");
    const rail = el("div", "kn-rail kn-rail--new");
    rail.setAttribute("role", "list");
    list.forEach((article) => rail.appendChild(renderNewTile(article, maps)));
    root.appendChild(rail);
    return root;
  };

  // --- Topics: the "planets" that filter the list -------------------------------------------

  window.knowledgeSections.renderTopics = function (data, onSelect) {
    const stats = window.knowledgeLogic.topicStats(data.knowledge.topics, data.knowledge.articles);
    const root = section("knowledge.topics_title", "kn-area-topics");
    const grid = el("div", "kn-topics");
    const buttons = {};
    stats.forEach((topic) => {
      const tile = el("button", "kn-topic" + (topic.complete ? " kn-topic--complete" : ""));
      tile.type = "button";
      tile.setAttribute("aria-pressed", "false");
      tile.setAttribute("aria-label", format("knowledge.topic_aria", { name: topic.name, r: topic.read, n: topic.total }));
      const state = topic.complete
        ? el("span", "kn-topic-state kn-topic-state--done", t("knowledge.topic_complete"))
        : el("span", "kn-topic-state", format("knowledge.topic_count", { r: topic.read, n: topic.total }));
      if (topic.complete) state.prepend(window.iconModule.renderIcon("star-filled"));
      const bar = el("span", "kn-topic-bar");
      const fill = el("span", "kn-topic-fill kn-pct-" + Math.round((topic.read / Math.max(1, topic.total)) * 10));
      bar.appendChild(fill);
      tile.append(cover(topic, "mini"), el("span", "kn-topic-name", topic.name), state, bar);
      tile.addEventListener("click", () => onSelect(topic.id));
      buttons[topic.id] = tile;
      grid.appendChild(tile);
    });
    root.appendChild(grid);
    root.setActive = (id) => Object.keys(buttons).forEach((key) => {
      buttons[key].setAttribute("aria-pressed", key === id ? "true" : "false");
      buttons[key].classList.toggle("kn-topic--active", key === id);
    });
    return root;
  };
})();

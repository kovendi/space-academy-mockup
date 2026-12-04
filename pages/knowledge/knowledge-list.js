// Knowledge base "all articles" list with search, status filter and topic filter.
// Adds window.knowledgeSections.renderList(data, { onClearTopic, onReset });
// the returned element has update({ topic }) to apply the topic picked in the topic grid.

window.knowledgeSections = window.knowledgeSections || {};

(function () {
  const t = window.i18n.t;
  const util = window.knowledgeSections.util;
  const el = util.el;
  const STATUS_LABELS = {
    all: t("knowledge.status_all"),
    new: t("knowledge.status_new"),
    progress: t("knowledge.status_progress"),
    read: t("knowledge.status_read"),
  };

  function stateBlock(article) {
    const status = window.knowledgeLogic.statusOf(article);
    if (status === "read") {
      const done = el("span", "kn-state kn-state--read");
      done.append(window.iconModule.renderIcon("check"), el("span", "", t("knowledge.state_read")));
      return done;
    }
    if (status === "progress") {
      const bar = window.progressBarModule.renderProgressBar({
        label: "",
        valueText: util.format("knowledge.state_progress", { n: article.progress }),
        percent: article.progress,
        layout: "inline",
        color: "primary",
      });
      bar.classList.add("kn-state-bar");
      return bar;
    }
    if (status === "new") return el("span", "kn-new-pill kn-new-pill--static", t("knowledge.new_pill"));
    return el("span", "kn-points", util.format("knowledge.points", { n: article.points }));
  }

  function renderRow(article, maps) {
    const row = el("button", "kn-row kn-row--" + window.knowledgeLogic.statusOf(article));
    row.type = "button";
    row.setAttribute("role", "listitem");
    const meta = el("span", "kn-row-meta");
    meta.append(util.trackTag(maps.tracks[article.track]), el("span", "", util.format("knowledge.minutes", { m: article.minutes })));
    if (article.hasQuiz) {
      const quiz = el("span", "kn-quiz");
      quiz.append(window.iconModule.renderIcon("trophy"), el("span", "", t("knowledge.has_quiz")));
      meta.appendChild(quiz);
    }
    const text = el("span", "kn-row-text");
    text.append(el("span", "kn-row-title", article.title), meta);
    row.append(util.cover(maps.topics[article.topic], "row"), text, stateBlock(article));
    row.addEventListener("click", () => util.openArticle(article));
    return row;
  }

  window.knowledgeSections.renderList = function (data, options) {
    const maps = util.lookup(data);
    const filters = { query: "", status: "all", topic: null };
    const root = el("section", "kn-section kn-area-list");
    const head = el("div", "kn-list-head");
    head.appendChild(el("h2", "kn-section-title", t("knowledge.list_title")));
    const count = el("span", "kn-hint");
    head.appendChild(count);

    const search = window.searchFieldModule.renderSearchField({
      id: "knowledge-search",
      label: t("knowledge.search_label"),
      placeholder: t("knowledge.search_placeholder"),
      minChars: 1,
      onSearch: (query) => {
        filters.query = query;
        paint();
      },
    });
    const status = window.chipsModule.renderChips({
      variant: "segmented",
      activeId: "all",
      ariaLabel: t("knowledge.status_label"),
      items: ["all", "new", "progress", "read"].map((id) => ({ id, label: STATUS_LABELS[id], icon: { all: "reorder", new: "sparkles", progress: "clock", read: "check" }[id] })),
      onChange: (id) => {
        filters.status = id;
        paint();
      },
    });
    const topicChip = el("button", "kn-topic-chip");
    topicChip.type = "button";
    topicChip.addEventListener("click", () => options.onClearTopic());
    const list = el("div", "kn-list");
    list.setAttribute("role", "list");
    root.append(head, search, status, topicChip, list);

    let painted = false;

    function nameOf(article) {
      return maps.tracks[article.track].name + " " + maps.topics[article.topic].name;
    }

    function renderEmpty() {
      const articlesExist = data.knowledge.articles.length > 0;
      return window.stateViewModule.renderStateView({
        icon: articlesExist ? "search" : "book",
        title: t(articlesExist ? "knowledge.no_results_title" : "knowledge.empty_title"),
        message: t(articlesExist ? "knowledge.no_results_message" : "knowledge.empty_message"),
        actionLabel: articlesExist ? t("knowledge.no_results_action") : undefined,
        onAction: options.onReset,
      });
    }

    function paint() {
      const items = window.knowledgeLogic.filterArticles(data.knowledge.articles, { ...filters, nameOf });
      count.textContent = util.format("knowledge.results", { n: items.length });
      topicChip.hidden = !filters.topic;
      if (filters.topic) {
        const topic = maps.topics[filters.topic];
        topicChip.replaceChildren(el("span", "", topic.emoji + " " + topic.name), window.iconModule.renderIcon("close"));
        topicChip.setAttribute("aria-label", util.format("knowledge.clear_topic", { name: topic.name }));
      }
      if (!items.length) {
        list.replaceChildren(renderEmpty());
      } else {
        list.replaceChildren(...items.map((article) => renderRow(article, maps)));
      }
      if (!painted) window.motion.stagger(list);
      painted = true;
    }

    root.update = (next) => {
      filters.topic = next.topic;
      paint();
    };
    paint();
    return root;
  };
})();

// Home sections: quiz rail and new-articles rail (horizontal tile lists).
// Adds window.homeSections.renderQuizzes(data) and renderArticles(data);
// each returns an element or null.

window.homeSections = window.homeSections || {};

(function () {
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderSection(titleKey, tiles) {
    const section = el("section", "home-rails-section");
    const head = el("div", "home-section-head");
    head.appendChild(el("h2", "home-section-title", window.i18n.t(titleKey)));
    const rail = el("div", "home-rail");
    rail.setAttribute("role", "list");
    tiles.forEach(function (tile) {
      rail.appendChild(tile);
    });
    section.append(head, rail);
    return section;
  }

  function renderTile(className) {
    const tile = el("button", className);
    tile.type = "button";
    tile.setAttribute("role", "listitem");
    return tile;
  }

  function stateRow(iconName, text) {
    const state = el("span", "home-tile-state");
    state.append(window.iconModule.renderIcon(iconName), el("span", "", text));
    return state;
  }

  function renderQuizTile(quiz) {
    const t = window.i18n.t;
    const ready = quiz.state === "ready";
    const tile = renderTile("home-quiz-tile home-quiz-tile--" + quiz.state);
    const footer = el("span", "home-tile-footer");
    footer.append(
      el("span", "home-points-pill", t("home.quiz_points").replace("{n}", quiz.points)),
      ready ? stateRow("play", t("home.quiz_ready")) : stateRow("lock", t("home.quiz_locked"))
    );
    tile.append(
      el("span", "home-tile-topic", quiz.topic),
      el("span", "home-tile-title", quiz.title),
      el("span", "home-tile-meta", t("home.quiz_meta").replace("{q}", quiz.questions).replace("{m}", quiz.minutes)),
      footer
    );
    if (ready) {
      tile.addEventListener("click", function () {
        window.pageTransition.go("../mission/mission.html");
      });
    } else {
      tile.addEventListener("click", function () {
        window.toastModule.showToast({ message: t("home.quiz_locked"), icon: "lock" });
        window.pageTransition.go("../article/article.html?id=" + encodeURIComponent(quiz.articleKnowledgeId) + "&from=home");
      });
    }
    return tile;
  }

  function renderArticleTile(article) {
    const t = window.i18n.t;
    const tile = renderTile("home-article-tile" + (article.read ? " home-article-tile--read" : ""));
    const cover = el("span", "home-cover home-cover--" + article.cover + " home-article-cover");
    cover.appendChild(window.iconModule.renderIcon("book"));
    if (article.isNew && !article.read) {
      cover.appendChild(el("span", "home-new-pill", t("home.article_new")));
    }
    const footer = el("span", "home-tile-footer");
    footer.appendChild(el("span", "", t("home.article_meta").replace("{m}", article.minutes)));
    footer.appendChild(
      article.read
        ? stateRow("check", t("home.article_read"))
        : el("span", "home-points-pill", t("home.quiz_points").replace("{n}", article.points))
    );
    tile.append(
      cover,
      el("span", "home-tile-topic", article.topic),
      el("span", "home-tile-title", article.title),
      footer
    );
    tile.addEventListener("click", function () {
      window.pageTransition.go("../article/article.html?id=" + encodeURIComponent(article.articleId) + "&from=home");
    });
    return tile;
  }

  window.homeSections.renderQuizzes = function (data) {
    const list = window.homeLogic.quizRail(data.home.quizzes, data.home.articles);
    if (!list.length) return null;
    return renderSection("home.quizzes_title", list.map(function (q) {
      const a = data.home.articles.find(function (x) { return x.id === q.articleId; });
      return renderQuizTile({ ...q, articleKnowledgeId: a ? a.articleId : "" });
    }));
  };

  window.homeSections.renderArticles = function (data) {
    const list = data.home.articles.slice().sort(function (a, b) {
      return a.read - b.read;
    });
    if (!list.length) return null;
    return renderSection("home.articles_title", list.map(renderArticleTile));
  };
})();

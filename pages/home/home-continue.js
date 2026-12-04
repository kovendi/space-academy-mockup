// Home section: "continue reading" card (resume article + locked quiz teaser,
// or the suggested article for a fresh player).
// Adds window.homeSections.renderContinue(data); returns an element or null.

window.homeSections = window.homeSections || {};

(function () {
  function openArticle(article) {
    window.pageTransition.go("../article/article.html?id=" + encodeURIComponent(article.articleId) + "&from=home");
  }

  function renderCover(article) {
    const cover = document.createElement("span");
    cover.className = "home-cover home-cover--" + article.cover;
    cover.appendChild(window.iconModule.renderIcon("book"));
    return cover;
  }

  function renderText(article, extra) {
    const block = document.createElement("div");
    block.className = "home-continue-text";
    const topic = document.createElement("p");
    topic.className = "home-hint";
    topic.textContent = article.topic;
    const title = document.createElement("h3");
    title.className = "home-continue-title";
    title.textContent = article.title;
    block.append(topic, title);
    if (extra) block.appendChild(extra);
    return block;
  }

  function renderResume(article, quizzes) {
    const t = window.i18n.t;
    const bar = window.progressBarModule.renderProgressBar({
      label: t("home.continue_left").replace("{n}", window.homeLogic.minutesLeft(article)),
      valueText: t("home.continue_progress").replace("{n}", article.progress),
      percent: article.progress,
      layout: "stacked",
      color: "primary"
    });
    const row = document.createElement("div");
    row.className = "home-continue-row";
    row.append(renderCover(article), renderText(article, bar));

    const content = document.createElement("div");
    content.className = "home-continue";
    content.append(
      row,
      window.buttonModule.renderButton({ label: t("home.continue_cta"), variant: "primary", onClick: () => openArticle(article) })
    );

    const quiz = quizzes.find(function (q) {
      return q.articleId === article.id;
    });
    if (quiz) {
      const teaser = document.createElement("div");
      teaser.className = "home-continue-quiz";
      const hint = document.createElement("p");
      hint.className = "home-hint";
      hint.textContent = t("home.continue_quiz_locked").replace("{n}", quiz.points);
      teaser.append(window.iconModule.renderIcon("lock"), hint);
      content.appendChild(teaser);
    }
    return window.cardModule.renderCard({ icon: "book", title: t("home.continue_title"), content: content });
  }

  function renderSuggested(article) {
    const t = window.i18n.t;
    const meta = document.createElement("p");
    meta.className = "home-hint";
    meta.textContent = t("home.article_meta").replace("{m}", article.minutes);
    const row = document.createElement("div");
    row.className = "home-continue-row";
    row.append(renderCover(article), renderText(article, meta));

    const content = document.createElement("div");
    content.className = "home-continue";
    content.append(
      row,
      window.buttonModule.renderButton({ label: t("home.continue_empty_cta"), variant: "primary", onClick: () => openArticle(article) })
    );
    return window.cardModule.renderCard({ icon: "book", title: t("home.continue_empty_title"), content: content });
  }

  window.homeSections.renderContinue = function (data) {
    const articles = data.home.articles;
    const quizzes = data.home.quizzes;
    const resume = window.homeLogic.resumeArticle(articles);
    if (resume) return renderResume(resume, quizzes);
    const suggested = window.homeLogic.suggestedArticle(articles);
    return suggested ? renderSuggested(suggested) : null;
  };
})();

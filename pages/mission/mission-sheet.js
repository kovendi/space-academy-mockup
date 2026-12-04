// Mission page: bottom sheet with the details of one level (stats, warnings, related articles,
// start button). Adds showQuizSheet to window.missionSections.

window.missionSections = window.missionSections || {};

(function () {
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function fill(template, values) {
    return Object.keys(values).reduce((text, key) => text.replace(`{${key}}`, values[key]), template);
  }

  function renderStars(quiz) {
    const row = el("div", "mission-sheet-stars");
    row.setAttribute("aria-hidden", "true");
    for (let i = 0; i < window.missionLogic.MAX_STARS; i += 1) {
      const star = window.iconModule.renderIcon("star-filled");
      star.classList.add("mission-star");
      if (quiz.slots[i]) star.classList.add("mission-star--lit");
      row.appendChild(star);
    }
    return row;
  }

  function lockedText(quiz) {
    const t = window.i18n.t;
    if (quiz.lockReason === "live") return t("live.sheet_locked");
    return quiz.lockReason === "parent" ? fill(t("mission.sheet_needs_parent"), { title: quiz.parentTitle }) : t("mission.sheet_locked");
  }

  function renderHero(quiz, world) {
    const t = window.i18n.t;
    const hero = el("div", "mission-sheet-hero");
    hero.style.setProperty("--tone", `var(--chart-${world.track.tone})`);
    const badge = el("span", "mission-sheet-level", String(quiz.level));
    if (quiz.isLive) badge.replaceChildren(window.iconModule.renderIcon("mic"));
    else if (quiz.state === "locked") badge.replaceChildren(window.iconModule.renderIcon("lock"));
    const text = el("div", "mission-sheet-hero-text");
    text.append(el("span", "mission-sheet-track", quiz.isLive ? t("live.sheet_kicker") : world.track.name), el("p", "mission-sheet-hint", quiz.hint));
    const result = quiz.attempts.used > 0
      ? fill(t("mission.sheet_best"), { correct: quiz.best, total: quiz.questions })
      : t("mission.sheet_new");
    const side = el("div", "mission-sheet-side");
    side.append(badge, renderStars(quiz));
    hero.append(side, text);
    const line = quiz.state === "locked" ? lockedText(quiz) : quiz.missed ? t("live.sheet_missed") : result;
    hero.appendChild(el("p", "mission-sheet-result", line));
    return hero;
  }

  // The three stars and exactly what earns each one, in any order.
  function renderStarGuide(quiz) {
    const t = window.i18n.t;
    const read = quiz.articles.filter((a) => a.read).length;
    const played = quiz.attempts.used > 0 && quiz.best !== null;
    const rows = [
      {
        title: t("mission.star_read"),
        note: !quiz.articles.length ? t("mission.star_read_none") : quiz.unread === 0 ? t("mission.star_read_all") : fill(t("mission.star_read_left"), { read, total: quiz.articles.length }),
      },
      {
        title: t("mission.star_solved"),
        note: quiz.slots[1] ? t("mission.star_done") : played ? fill(t("mission.star_solved_try"), { correct: quiz.best, need: Math.ceil(quiz.questions * 0.5 - 1e-9) }) : t("mission.star_solved_new"),
      },
      {
        title: t("mission.star_perfect"),
        note: quiz.slots[2] ? t("mission.star_done") : played ? fill(t("mission.star_perfect_try"), { correct: quiz.best, total: quiz.questions }) : t("mission.star_perfect_new"),
      },
    ];
    const box = el("section", "mission-sheet-guide");
    box.appendChild(el("h3", "mission-sheet-articles-title", t("mission.star_guide_title")));
    const list = el("ul", "mission-guide-list");
    rows.forEach((row, i) => {
      const item = el("li", `mission-guide-row${quiz.slots[i] ? " mission-guide-row--lit" : ""}`);
      const star = window.iconModule.renderIcon("star-filled");
      star.classList.add("mission-star");
      if (quiz.slots[i]) star.classList.add("mission-star--lit");
      const text = el("span", "mission-guide-text");
      text.append(el("span", "mission-guide-title", row.title), el("span", "mission-guide-note", row.note));
      item.append(star, text);
      list.appendChild(item);
    });
    box.append(list, el("p", "mission-sheet-legend", t("mission.star_any_order")));
    return box;
  }

  function stat(icon, value, label) {
    const item = el("div", "mission-sheet-stat");
    const head = el("div", "mission-sheet-stat-value");
    head.append(window.iconModule.renderIcon(icon), el("span", "", value));
    item.append(head, el("span", "mission-sheet-stat-label", label));
    return item;
  }

  function renderStats(quiz) {
    const t = window.i18n.t;
    const row = el("div", "mission-sheet-stats");
    row.appendChild(stat("chat-outline", quiz.questions, t("mission.sheet_questions")));
    row.appendChild(stat("bolt", fill(t("mission.sheet_tries_left"), { used: quiz.attempts.used, max: quiz.attempts.max }), t("mission.sheet_tries")));
    if (quiz.timeLimit > 0) row.appendChild(stat("clock", fill(t("mission.sheet_minutes"), { n: quiz.timeLimit }), t("mission.sheet_time")));
    row.appendChild(stat("star", `+${quiz.points}`, t("mission.sheet_reward")));
    return row;
  }

  // Live quiz: the window it can be played in, and what a closed one means.
  function renderLiveBanner(quiz) {
    const t = window.i18n.t;
    const lm = window.liveModule;
    const lang = document.documentElement.lang;
    const now = Date.now();
    const time = lm.timeOfDay(quiz.live.closesAt, lang);
    if (quiz.state === "locked") {
      return window.bannerModule.renderBanner({ text: fill(t("live.banner_upcoming"), { start: lm.timeOfDay(quiz.live.opensAt, lang), end: time }), variant: "info", icon: "clock" });
    }
    if (quiz.state === "expired") {
      return window.bannerModule.renderBanner({ text: t(quiz.missed ? "live.banner_missed" : "live.banner_done"), variant: quiz.missed ? "warning" : "info", icon: quiz.missed ? "exclamationmark-circle" : "check" });
    }
    return window.bannerModule.renderBanner({ text: fill(t("live.banner_open"), { time, n: lm.minutesLeft(quiz.live.closesAt - now) }), variant: "warning", icon: "mic" });
  }

  function renderWarning(quiz) {
    const t = window.i18n.t;
    if (quiz.isLive) return renderLiveBanner(quiz);
    let key = null;
    if (quiz.boss && quiz.triesLeft > 0) key = quiz.articles.length ? "mission.sheet_warn_single_articles" : "mission.sheet_warn_single";
    else if (quiz.triesLeft === 1 && quiz.attempts.max > 1) key = "mission.sheet_warn_last";
    if (!key || quiz.state === "locked") return null;
    return window.bannerModule.renderBanner({ text: t(key), variant: "warning", icon: "exclamationmark-circle" });
  }

  function articleStatus(article) {
    const t = window.i18n.t;
    if (article.read) return { text: t("mission.article_read"), icon: "check", cls: "mission-article--read" };
    const minutes = fill(t("mission.article_minutes"), { n: article.minutes });
    if (article.progress > 0) return { text: `${fill(t("mission.article_progress"), { n: article.progress })} · ${minutes}`, icon: "book", cls: "" };
    return { text: minutes, icon: "book", cls: "" };
  }

  function renderArticle(article) {
    const status = articleStatus(article);
    const row = el("button", `mission-article ${status.cls}`);
    row.type = "button";
    const icon = el("span", "mission-article-icon");
    icon.appendChild(window.iconModule.renderIcon(status.icon));
    const text = el("span", "mission-article-text");
    text.append(el("span", "mission-article-title", article.title), el("span", "mission-article-meta", status.text));
    row.append(icon, text, window.iconModule.renderIcon("chevron-right"));
    row.addEventListener("click", () => window.pageTransition.go("../article/article.html?id=" + encodeURIComponent(article.id) + "&from=mission"));
    return row;
  }

  function renderArticles(quiz) {
    if (!quiz.articles.length) return null;
    const t = window.i18n.t;
    const read = quiz.articles.filter((a) => a.read).length;
    const box = el("section", "mission-sheet-articles");
    const head = el("div", "mission-sheet-articles-head");
    head.append(el("h3", "mission-sheet-articles-title", t(quiz.unread ? "mission.sheet_articles_star" : "mission.sheet_articles")), el("span", "mission-sheet-articles-count", fill(t("mission.sheet_articles_count"), { read, total: quiz.articles.length })));
    box.appendChild(head);
    quiz.articles.forEach((a) => box.appendChild(renderArticle(a)));
    return box;
  }

  function renderCta(quiz, close) {
    const t = window.i18n.t;
    const cta = el("div", "mission-sheet-cta");
    let label = t("mission.cta_start");
    let variant = "primary";
    let disabled = false;
    if (quiz.state === "expired") {
      label = t("live.cta_closed");
      disabled = true;
    } else if (quiz.state === "locked") {
      if (quiz.lockReason === "live") label = t("live.cta_locked");
      else label = quiz.lockReason === "parent" ? t("mission.cta_locked") : fill(t("mission.opens_in"), { n: quiz.opensInDays });
      disabled = true;
    } else if (quiz.state === "done" && quiz.triesLeft === 0) {
      label = t("mission.cta_spent");
      disabled = true;
    } else if (quiz.state === "done") {
      label = quiz.canRetry ? t("mission.cta_retry") : t("mission.cta_replay");
      variant = quiz.canRetry ? "primary" : "secondary";
    }
    const icon = disabled ? null : window.iconModule.renderIcon("rocket");
    cta.appendChild(window.buttonModule.renderButton({
      label,
      variant,
      disabled,
      iconNode: icon,
      onClick: () => {
        close();
        window.pageTransition.go(`../quiz/quiz.html?id=${quiz.id}`);
      },
    }));
    return cta;
  }

  function showQuizSheet(quiz, world) {
    const content = el("div", "mission-sheet");
    const holder = { close: () => {} };
    content.appendChild(renderHero(quiz, world));
    content.appendChild(renderStats(quiz));
    const warning = renderWarning(quiz);
    if (warning) content.appendChild(warning);
    content.appendChild(renderStarGuide(quiz));
    const articles = renderArticles(quiz);
    if (articles) content.appendChild(articles);
    content.appendChild(renderCta(quiz, () => holder.close()));
    const sheet = window.bottomSheetModule.showBottomSheet({ title: quiz.title, content });
    holder.close = sheet.close;
    return sheet;
  }

  window.missionSections.showQuizSheet = showQuizSheet;
})();

// Home streaks card: the two 6-day streaks (knowledge base, quiz), each with a pip meter, an
// encouraging line and, while today is still open, a button to the recommended article / quiz.
// Adds renderStreaks to window.homeSections.

window.homeSections = window.homeSections || {};

(function () {
  const KINDS = [
    { kind: "knowledge", icon: "book", title: "home.streak_knowledge", risk: "home.streak_risk_knowledge", start: "home.streak_start_knowledge" },
    { kind: "quiz", icon: "bolt", title: "home.streak_quiz", risk: "home.streak_risk_quiz", start: "home.streak_start_quiz" },
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderPips(streak, length) {
    const row = el("div", "home-streak-pips");
    row.setAttribute("aria-hidden", "true");
    for (let i = 0; i < length; i++) {
      let state = "future";
      if (i < streak.current) state = i === streak.current - 1 && streak.todayDone ? "today" : "done";
      else if (i === streak.current && !streak.todayDone) state = "next";
      const pip = el("span", `home-streak-pip home-streak-pip--${state}`);
      if (state === "done" || state === "today") pip.appendChild(window.iconModule.renderIcon(state === "today" ? "flame" : "check"));
      row.appendChild(pip);
    }
    return row;
  }

  function open(item) {
    const articleUrl = (a) => "../article/article.html?id=" + encodeURIComponent(a.articleId) + "&from=home";
    if (item.kind === "knowledge") {
      window.pageTransition.go(item.advice && item.advice.target ? articleUrl(item.advice.target) : "../knowledge/knowledge.html");
    } else {
      window.pageTransition.go("../mission/mission.html");
    }
  }

  function messageKey(def, state) {
    if (state === "complete") return "home.streak_complete";
    if (state === "done") return "home.streak_done";
    return state === "at-risk" ? def.risk : def.start;
  }

  function ctaLabel(def, advice) {
    const t = window.i18n.t;
    const target = advice && advice.target;
    if (def.kind === "knowledge") return target ? t("home.streak_cta_read").replace("{title}", target.title) : t("home.streak_cta_knowledge");
    return target ? t("home.streak_cta_quiz").replace("{title}", target.title) : t("home.streak_cta_quiz_map");
  }

  function renderRow(def, streak, advice, length, primary) {
    const t = window.i18n.t;
    const logic = window.homeLogic;
    const state = logic.streakState(streak);
    const row = el("div", `home-streak home-streak--${state}`);

    const head = el("div", "home-streak-head");
    const icon = window.iconModule.renderIcon(def.icon);
    icon.classList.add("home-streak-icon");
    head.append(icon, el("span", "home-streak-title", t(def.title)));
    head.appendChild(el("span", "home-streak-count", t("home.streak_count").replace("{n}", streak.current).replace("{total}", length)));
    row.append(head, renderPips(streak, length));
    row.appendChild(el("p", "home-streak-text", t(messageKey(def, state)).replace("{n}", streak.current)));

    if (advice) {
      row.appendChild(
        window.buttonModule.renderButton({
          label: ctaLabel(def, advice),
          variant: primary ? "primary" : "secondary",
          fullWidth: true,
          onClick: () => open({ kind: def.kind, advice }),
        })
      );
    }
    return row;
  }

  function renderStreaks(data) {
    const t = window.i18n.t;
    const logic = window.homeLogic;
    const streaks = data.profile.streak;
    const advice = logic.streakAdvice(streaks, data.home.articles, data.home.quizzes);

    const content = el("div", "home-streaks");
    KINDS.forEach((def) => {
      const adv = advice.find((a) => a.kind === def.kind) || null;
      content.appendChild(renderRow(def, streaks[def.kind], adv, logic.STREAK_LENGTH, !!adv && adv === advice[0]));
    });
    content.appendChild(el("p", "home-hint home-streaks-hint", t("home.streak_rule")));

    return window.cardModule.renderCard({ icon: "flame", title: t("home.streaks_title"), content });
  }

  window.homeSections.renderStreaks = renderStreaks;
})();

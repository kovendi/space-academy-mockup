// Home live sheet: details of the live event (host, schedule, content, the rule, actions).
// Adds showLiveSheet to window.homeSections. Loaded after home-live.js.

window.homeSections = window.homeSections || {};

(function () {
  const LM = window.liveModule;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function fill(template, values) {
    return Object.keys(values).reduce((text, key) => text.replace(`{${key}}`, values[key]), template);
  }

  function renderHero(live, phase) {
    const hero = el("div", "home-live-sheet-hero");
    hero.append(window.homeSections.livePill(phase), el("p", "home-live-sheet-summary", live.summary));
    const host = el("div", "home-live-sheet-host");
    const text = el("span", "home-live-sheet-host-text");
    text.append(el("span", "home-live-sheet-label", window.i18n.t("live.sheet_host")), el("span", "home-live-host-name", `${live.host.name} · ${live.host.role}`));
    host.append(window.homeSections.liveAvatar(live.host), text);
    hero.appendChild(host);
    return hero;
  }

  // Broadcast and quiz window as two timeline rows; the one running now is marked.
  function renderSchedule(live, phase) {
    const t = window.i18n.t;
    const lang = document.documentElement.lang;
    const rows = [
      { icon: "mic", text: fill(t("live.sheet_when_broadcast"), { start: LM.timeOfDay(live.startsAt, lang), end: LM.timeOfDay(live.endsAt, lang) }), on: phase === "live" },
      { icon: "rocket", text: fill(t("live.sheet_when_quiz"), { start: LM.timeOfDay(live.startsAt, lang), end: LM.timeOfDay(live.quizClosesAt, lang) }), on: phase === "live" || phase === "quiz" },
    ];
    const box = el("section", "home-live-sheet-block");
    box.appendChild(el("h3", "home-live-sheet-label", t("live.sheet_when")));
    const list = el("ul", "home-live-sheet-list");
    rows.forEach((row) => {
      const item = el("li", `home-live-sheet-row${row.on ? " home-live-sheet-row--on" : ""}`);
      item.append(window.iconModule.renderIcon(row.icon), el("span", "", row.text));
      list.appendChild(item);
    });
    box.appendChild(list);
    return box;
  }

  function quizNote(live, phase) {
    const t = window.i18n.t;
    const quiz = live.quiz;
    if (quiz.attempts.used > 0) return fill(t("live.content_quiz_done"), { correct: quiz.best, total: quiz.questions });
    if (phase === "upcoming") return t("live.content_quiz_locked");
    if (phase === "ended") return t("live.content_quiz_missed");
    return fill(t("live.content_quiz_open"), { n: LM.minutesLeft(live.quizClosesAt - Date.now()) });
  }

  function renderContent(live, phase, close) {
    const t = window.i18n.t;
    const box = el("section", "home-live-sheet-block");
    box.appendChild(el("h3", "home-live-sheet-label", t("live.sheet_content")));
    const list = el("ul", "home-live-sheet-list");
    live.contents.forEach((c) => {
      const isQuiz = c.type === "quiz";
      const done = isQuiz ? c.quiz.attempts.used > 0 : c.article.read;
      const row = el("button", `home-live-content${done ? " home-live-content--done" : ""}`);
      row.type = "button";
      const icon = el("span", "home-live-content-icon");
      icon.appendChild(window.iconModule.renderIcon(done ? "check" : isQuiz ? "rocket" : "book"));
      const text = el("span", "home-live-content-text");
      const title = isQuiz ? c.quiz.title : c.article.title;
      const note = isQuiz ? quizNote(live, phase) : t(c.article.read ? "live.content_read" : "live.content_minutes").replace("{n}", c.article.minutes);
      text.append(el("span", "home-live-content-kind", t(isQuiz ? "live.content_quiz" : "live.content_article")), el("span", "home-live-content-title", title), el("span", "home-live-content-note", note));
      row.append(icon, text, window.iconModule.renderIcon("chevron-right"));
      row.addEventListener("click", () => {
        close();
        // A finished or closed quiz cannot be played again: the map shows the result.
        const open = !isQuiz || (!done && (phase === "live" || phase === "quiz"));
        const url = isQuiz ? (open ? `../quiz/quiz.html?id=${c.quiz.id}` : "../mission/mission.html") : `../article/article.html?id=${encodeURIComponent(c.article.id)}&from=home`;
        window.pageTransition.go(url);
      });
      const item = el("li");
      item.appendChild(row);
      list.appendChild(item);
    });
    box.appendChild(list);
    return box;
  }

  function showLiveSheet(live, phase) {
    const content = el("div", "home-live-sheet");
    const holder = { close: () => {} };
    content.append(renderHero(live, phase), renderSchedule(live, phase), renderContent(live, phase, () => holder.close()));
    content.appendChild(window.bannerModule.renderBanner({ text: window.i18n.t("live.rule"), variant: "info", icon: "info" }));
    const sheet = window.bottomSheetModule.showBottomSheet({ title: live.title, content });
    holder.close = sheet.close;
    return sheet;
  }

  window.homeSections.showLiveSheet = showLiveSheet;
})();

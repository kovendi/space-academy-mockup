// Streaks card: the knowledge-base and quiz 6-day streaks, each a dot row + status line.
// Adds renderStreak to window.profileSections.

window.profileSections = window.profileSections || {};

(function () {
  const KINDS = [
    { kind: "knowledge", icon: "book", title: "profile.streak_knowledge" },
    { kind: "quiz", icon: "bolt", title: "profile.streak_quiz" },
  ];

  const DOT_ICONS = {
    done: "check",
    "today-done": "flame",
    "today-open": "play",
    future: null,
  };

  const STATE_KEYS = {
    complete: "profile.streak_complete",
    done: "profile.streak_done",
    "at-risk": "profile.streak_open",
    empty: "profile.streak_empty",
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderDots(streak) {
    const row = el("div", "profile-week");
    row.setAttribute("aria-hidden", "true");
    window.profileLogic.streakDots(streak).forEach((state) => {
      const dot = el("span", `profile-day-dot profile-day-dot--${state}`);
      const icon = DOT_ICONS[state];
      if (icon) dot.appendChild(window.iconModule.renderIcon(icon));
      row.appendChild(dot);
    });
    return row;
  }

  function renderRow(def, streak) {
    const t = window.i18n.t;
    const logic = window.profileLogic;
    const row = el("div", "profile-streak-row");

    const head = el("div", "profile-streak-count");
    const icon = window.iconModule.renderIcon(def.icon);
    icon.classList.add("profile-flame");
    head.append(icon, el("span", "profile-streak-label", t(def.title)));
    head.appendChild(el("span", "profile-streak-days", t("profile.streak_count").replace("{n}", streak.current).replace("{total}", logic.STREAK_LENGTH)));
    head.appendChild(el("span", "profile-hint profile-streak-completed", t("profile.streak_completed").replace("{n}", streak.completed)));
    row.append(head, renderDots(streak));
    row.appendChild(el("p", "profile-streak-text", t(STATE_KEYS[logic.streakState(streak)])));
    return row;
  }

  function renderStreak(data) {
    const t = window.i18n.t;
    const content = el("div", "profile-streak");
    KINDS.forEach((def) => content.appendChild(renderRow(def, data.streak[def.kind])));
    content.appendChild(el("p", "profile-streak-text profile-streak-rule", t("profile.streak_rule")));

    return window.cardModule.renderCard({ icon: "flame", title: t("profile.streak_title"), content });
  }

  window.profileSections.renderStreak = renderStreak;
})();

// Daily streak card: week strip + summary line.
// Adds renderStreak to window.profileSections.

window.profileSections = window.profileSections || {};

(function () {
  // Keys date.weekday_short_0..6 exist in the locales; built here so the key check sees a plain variable.
  function weekdayKey(n) {
    return "date.weekday_short_" + n;
  }

  const DOT_ICONS = {
    done: "check",
    "today-done": "flame",
    "today-open": "play",
    missed: "close",
    future: null,
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderWeek(streak) {
    const t = window.i18n.t;
    const logic = window.profileLogic;
    const states = logic.weekStrip(streak.week, streak.todayIndex);
    const row = el("div", "profile-week");
    states.forEach((state, i) => {
      const day = el("div", "profile-day");
      day.appendChild(el("span", "profile-day-label", window.i18n.t(weekdayKey(logic.weekdayIndex(i)))));
      const dot = el("span", `profile-day-dot profile-day-dot--${state}`);
      const icon = DOT_ICONS[state];
      if (icon) {
        const iconEl = window.iconModule.renderIcon(icon);
        iconEl.setAttribute("aria-hidden", "true");
        dot.appendChild(iconEl);
      }
      day.appendChild(dot);
      row.appendChild(day);
    });
    return row;
  }

  function renderSummary(streak) {
    const t = window.i18n.t;
    const summary = el("div", "profile-streak-summary");

    const count = el("div", "profile-streak-count");
    const flame = window.iconModule.renderIcon("flame");
    flame.classList.add("profile-flame");
    count.appendChild(flame);
    count.appendChild(el("span", "profile-streak-number", String(streak.current)));
    count.appendChild(el("span", "profile-streak-days", t("profile.streak_days").replace("{n}", streak.current)));
    summary.appendChild(count);

    let key = "profile.streak_open";
    if (streak.current === 0) key = "profile.streak_empty";
    else if (window.profileLogic.streakState(streak.week, streak.todayIndex) === "done-today") key = "profile.streak_done";
    summary.appendChild(el("p", "profile-streak-text", t(key)));
    return summary;
  }

  function renderStreak(data) {
    const t = window.i18n.t;
    const streak = data.streak;
    const content = el("div", "profile-streak");
    content.appendChild(renderWeek(streak));
    content.appendChild(renderSummary(streak));

    return window.cardModule.renderCard({
      icon: "flame",
      title: t("profile.streak_title"),
      headerRight: el("span", "profile-hint", t("profile.streak_best").replace("{n}", streak.best)),
      content,
    });
  }

  window.profileSections.renderStreak = renderStreak;
})();

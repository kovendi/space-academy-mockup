// Mission page: sticky progress strip (streak, done levels, collected stars, jump-to-next button).
// Adds renderHud to window.missionSections.

window.missionSections = window.missionSections || {};

(function () {
  function chip(icon, text, modifier, label) {
    const node = document.createElement("span");
    node.className = `mission-chip ${modifier}`;
    node.setAttribute("aria-label", label);
    node.appendChild(window.iconModule.renderIcon(icon));
    const value = document.createElement("span");
    value.textContent = text;
    node.appendChild(value);
    return node;
  }

  function renderJump(onJump) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mission-jump";
    button.setAttribute("aria-label", window.i18n.t("mission.jump"));
    button.appendChild(window.iconModule.renderIcon("rocket"));
    button.addEventListener("click", onJump);
    return button;
  }

  // Shows where the next mission is: rocket when in view, an arrow when it is off screen.
  function setJumpDirection(button, direction) {
    if (button.dataset.dir === direction) return;
    button.dataset.dir = direction;
    const icon = direction === "up" ? "arrow-up" : direction === "down" ? "arrow-down" : "rocket";
    button.replaceChildren(window.iconModule.renderIcon(icon));
  }

  function renderHud({ summary, streak, onJump }) {
    const t = window.i18n.t;
    const hud = document.createElement("div");
    hud.className = "mission-hud";
    hud.setAttribute("role", "group");
    hud.setAttribute("aria-label", t("mission.hud_label"));

    const streakText = t("mission.hud_streak").replace("{n}", streak.current);
    const doneText = t("mission.hud_done").replace("{done}", summary.done).replace("{total}", summary.total);
    const starsText = t("mission.hud_stars").replace("{n}", summary.stars).replace("{max}", summary.maxStars);

    const chips = document.createElement("div");
    chips.className = "mission-chips";
    chips.append(
      chip("flame", streak.current, "mission-chip--streak", streakText),
      chip("check", `${summary.done}/${summary.total}`, "mission-chip--done", doneText),
      chip("star-filled", `${summary.stars}/${summary.maxStars}`, "mission-chip--stars", starsText),
    );
    hud.appendChild(chips);
    if (summary.current) hud.appendChild(renderJump(onJump));
    return hud;
  }

  const PROFESSION_ICONS = { general: "star", astronomer: "sparkles", pilot: "rocket", engineer: "sliders", doctor: "shield", biologist: "flame" };

  // Profession switcher: the levels on the map belong to the chosen profession.
  function renderSwitcher({ professions, activeId, onChange }) {
    return window.chipsModule.renderChips({
      items: professions.map((p) => ({ id: p.id, label: p.name, icon: PROFESSION_ICONS[p.id] || "book" })),
      variant: "chips",
      activeId,
      ariaLabel: window.i18n.t("mission.professions_label"),
      onChange,
    });
  }

  window.missionSections.renderHud = renderHud;
  window.missionSections.renderSwitcher = renderSwitcher;
  window.missionSections.setJumpDirection = setJumpDirection;
})();

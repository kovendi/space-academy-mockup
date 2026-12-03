// Home hero: greeting line and streak/points chips.
// Adds renderHero to window.homeSections.

window.homeSections = window.homeSections || {};

(function () {
  function subKey(state) {
    return { done: "home.sub_done", "at-risk": "home.sub_open", empty: "home.sub_empty" }[state];
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderSub(state) {
    return el("p", "home-hero-sub", window.i18n.t(subKey(state)));
  }

  function chip(icon, text, modifier) {
    const c = el("span", modifier ? `home-chip ${modifier}` : "home-chip");
    c.appendChild(window.iconModule.renderIcon(icon));
    c.appendChild(el("span", "", text));
    return c;
  }

  function renderChips(player, streak, state) {
    const t = window.i18n.t;
    const lang = document.documentElement.lang;
    const row = el("div", "home-chips");
    let modifier = "";
    if (state === "at-risk") modifier = "home-chip--warning";
    else if (state === "done") modifier = "home-chip--positive";
    row.appendChild(chip("flame", t("home.streak_days").replace("{n}", streak.current), modifier));
    row.appendChild(chip("star", t("home.chip_points").replace("{n}", player.seasonPoints.toLocaleString(lang)), ""));
    return row;
  }

  function renderHero(data) {
    const player = data.profile.player;
    const streak = data.profile.streak;
    const state = window.homeLogic.streakState(streak);
    const hero = el("section", "home-hero");
    hero.classList.add("theme-dark");
    hero.appendChild(window.spaceSceneModule.renderSpaceScene({ variant: "home" }));
    hero.appendChild(renderSub(state));
    hero.appendChild(renderChips(player, streak, state));
    return hero;
  }

  window.homeSections.renderHero = renderHero;
})();

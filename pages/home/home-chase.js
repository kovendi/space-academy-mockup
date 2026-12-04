/**
 * Home sections: badge chase, rival, crew.
 * Usage: window.homeSections.renderChase(data) / renderRival(data) / renderCrew(data)
 * data = { home, profile }; each returns an element or null (null = section hidden).
 */
window.homeSections = window.homeSections || {};

(function () {
  function soon() {
    window.toastModule.showToast({ message: window.i18n.t("home.coming_soon"), icon: "info" });
  }

  function openLeaderboard() {
    window.pageTransition.go("../leaderboard/leaderboard.html?scope=players&period=season");
  }

  function chaseKey(kind) {
    return "home.chase_" + kind;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderChaseRow(badge, kind) {
    const t = window.i18n.t;
    const lang = document.documentElement.lang;
    const item = el("li");
    const row = el("button", "home-chase-row");
    row.type = "button";

    const medal = el("span", "home-chase-medal");
    medal.appendChild(window.iconModule.renderIcon(badge.icon));

    const text = el("span", "home-chase-text");
    text.appendChild(el("span", "home-chase-name", badge.name));
    text.appendChild(
      window.progressBarModule.renderProgressBar({
        label: t("home.chase_stars").replace("{n}", badge.stars),
        valueText: badge.percent + "%",
        percent: badge.percent,
        layout: "stacked",
        color: "accent"
      })
    );
    text.appendChild(
      el("p", "home-hint", t(chaseKey(kind)).replace("{n}", badge.remaining.toLocaleString(lang)))
    );

    row.append(medal, text, window.iconModule.renderIcon("chevron-right"));
    row.addEventListener("click", function () {
      const target = { quiz: "../mission/mission.html", article: "../knowledge/knowledge.html" }[kind];
      if (target) window.pageTransition.go(target);
      else soon();
    });
    item.appendChild(row);
    return item;
  }

  function renderChase(data) {
    const list = window.homeLogic.chaseList(data.profile.badges);
    if (!list.length) return null;
    const content = el("ul", "home-chase");
    list.forEach(function (badge) {
      const kind = data.home.chaseKind[badge.id] || "generic";
      content.appendChild(renderChaseRow(badge, kind));
    });
    return window.cardModule.renderCard({
      icon: "trophy",
      title: window.i18n.t("home.chase_title"),
      content: content
    });
  }

  function renderRival(data) {
    const t = window.i18n.t;
    const rival = data.home.rival;
    if (!rival) return null;
    const place = window.homeLogic.rankOf(data.profile.ranks, "category_season");

    let headerRight;
    if (place !== null) {
      headerRight = el("span", "home-hint", t("home.rival_place").replace("{place}", place));
    }

    const content = el("div");
    const text = t("home.rival_text")
      .replace("{n}", rival.pointsBehind)
      .replace("{name}", rival.nickname)
      .replace("{place}", rival.place);
    content.appendChild(el("p", "home-rival-text", text));
    content.appendChild(
      window.buttonModule.renderButton({ label: t("home.rival_cta"), variant: "secondary", onClick: openLeaderboard })
    );

    return window.cardModule.renderCard({
      icon: "chart-line",
      title: t("home.rival_title"),
      headerRight: headerRight,
      content: content
    });
  }

  function renderCrew(data) {
    const t = window.i18n.t;
    const crew = data.profile.crew;
    if (!crew) return null;

    const stack = el("span", "home-crew-stack");
    crew.avatars.forEach(function (avatar) {
      const node = el("span", "home-avatar home-avatar--" + avatar.background + " home-avatar--sm", avatar.character);
      node.setAttribute("aria-hidden", "true");
      stack.appendChild(node);
    });

    const row = el("button", "home-crew-row");
    row.type = "button";
    row.append(stack, el("span", "home-crew-text", t("home.crew_text").replace("{n}", data.home.crewToday)));
    row.addEventListener("click", soon);

    return window.cardModule.renderCard({
      icon: "users",
      title: t("home.crew_title"),
      headerRight: el(
        "span",
        "home-hint",
        t("home.crew_members").replace("{n}", crew.members).replace("{limit}", crew.limit)
      ),
      content: row
    });
  }

  window.homeSections.renderChase = renderChase;
  window.homeSections.renderRival = renderRival;
  window.homeSections.renderCrew = renderCrew;
})();

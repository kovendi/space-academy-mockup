// Profile hero: avatar, identity, "next star" bar and stats strip.
// Adds renderAvatar and renderHero to window.profileSections.

window.profileSections = window.profileSections || {};

(function () {
  function renderAvatar(avatar, size) {
    const el = document.createElement("span");
    el.className = `profile-avatar profile-avatar--${size} profile-avatar--${avatar.background}`;
    el.setAttribute("aria-hidden", "true");
    el.textContent = avatar.character;
    return el;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function iconButton(icon, label) {
    const t = window.i18n.t;
    const btn = el("button", "profile-icon-button");
    btn.type = "button";
    btn.setAttribute("aria-label", label);
    btn.appendChild(window.iconModule.renderIcon(icon));
    btn.addEventListener("click", () => {
      window.toastModule.showToast({ message: t("profile.coming_soon"), icon: "info" });
    });
    return btn;
  }

  function pill(icon, text) {
    const p = el("span", "profile-pill");
    p.appendChild(window.iconModule.renderIcon(icon));
    p.appendChild(el("span", "", text));
    return p;
  }

  function stat(icon, label, iconClass) {
    const wrap = el("div", "profile-stat");
    const iconEl = window.iconModule.renderIcon(icon);
    if (iconClass) iconEl.classList.add(iconClass);
    wrap.appendChild(iconEl);
    const value = el("span", "profile-stat-value");
    wrap.appendChild(value);
    wrap.appendChild(el("span", "profile-stat-label", label));
    return { wrap, value };
  }

  function renderTop(player) {
    const t = window.i18n.t;
    const lang = document.documentElement.lang;

    const top = el("div", "profile-hero-top");

    const avatarWrap = el("div", "profile-avatar-wrap");
    avatarWrap.appendChild(renderAvatar(player.avatar, "xl"));
    top.appendChild(avatarWrap);

    const id = el("div", "profile-hero-id");
    id.appendChild(el("h2", "profile-nickname", player.nickname));
    const pills = el("div", "profile-pills");
    pills.appendChild(pill("profile", player.category));
    id.appendChild(pills);
    id.appendChild(
      el(
        "p",
        "profile-season",
        t("profile.season_line")
          .replace("{season}", player.seasonName)
          .replace("{points}", player.seasonPoints.toLocaleString(lang))
      )
    );
    top.appendChild(id);

    const actions = el("div", "profile-hero-actions");
    actions.appendChild(iconButton("edit", t("profile.edit")));
    actions.appendChild(iconButton("share", t("profile.share")));
    top.appendChild(actions);
    return top;
  }

  function renderNextStar(badges) {
    const next = window.profileLogic.nextStar(badges);
    if (!next) return null;
    const t = window.i18n.t;
    const lang = document.documentElement.lang;
    const wrap = el("div", "profile-next-star");
    wrap.appendChild(
      window.progressBarModule.renderProgressBar({
        label: t("profile.next_star").replace("{name}", next.name),
        valueText: t("profile.next_star_value")
          .replace("{current}", next.current.toLocaleString(lang))
          .replace("{target}", next.target.toLocaleString(lang)),
        percent: next.percent,
        layout: "stacked",
        color: "primary",
      })
    );
    wrap.appendChild(el("p", "profile-next-star-hint", t("profile.badge_next").replace("{n}", next.remaining.toLocaleString(lang))));
    return wrap;
  }

  function renderStats(data) {
    const t = window.i18n.t;
    const lang = document.documentElement.lang;
    const strip = el("div", "profile-stats");

    const points = stat("star-filled", t("profile.stat_points"));
    window.motion.countUp(points.value, data.player.totalPoints, (v) => Math.round(v).toLocaleString(lang));
    strip.appendChild(points.wrap);

    const streak = stat("flame", t("profile.stat_streak"), "profile-flame");
    window.motion.countUp(streak.value, Math.max(data.streak.knowledge.current, data.streak.quiz.current), (v) => String(Math.round(v)));
    strip.appendChild(streak.wrap);

    const rank = stat("trophy", t("profile.stat_rank"));
    const first = data.ranks[0];
    if (first) {
      const place = window.profileLogic.formatPlace(first.place);
      const trend = window.profileLogic.trendOf(first.previous, first.place);
      rank.value.textContent = place;
      let trendText = t("profile.trend_same");
      if (trend.dir !== "same") {
        const icon = window.iconModule.renderIcon(trend.dir === "up" ? "arrow-up" : "arrow-down");
        icon.classList.add("profile-trend-icon");
        rank.value.appendChild(icon);
        trendText = t(trend.dir === "up" ? "profile.trend_up" : "profile.trend_down").replace("{n}", trend.amount);
      }
      rank.wrap.setAttribute("aria-label", `${t("profile.stat_rank")}: ${place}, ${trendText}`);
    } else {
      rank.value.textContent = "–";
    }
    strip.appendChild(rank.wrap);
    return strip;
  }

  function renderHero(data) {
    const hero = el("header", "profile-hero theme-dark");
    hero.appendChild(window.spaceSceneModule.renderSpaceScene({ variant: "profile" }));
    hero.appendChild(renderTop(data.player));
    const nextStar = renderNextStar(data.badges);
    if (nextStar) hero.appendChild(nextStar);
    hero.appendChild(renderStats(data));
    return hero;
  }

  window.profileSections.renderAvatar = renderAvatar;
  window.profileSections.renderHero = renderHero;
})();

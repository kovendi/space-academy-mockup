// Profile section: badges card with 5-star levels and a detail sheet.
// Adds window.profileSections.renderBadges(profile).

window.profileSections = window.profileSections || {};

(function () {
  const FIRST_ROW_COUNT = 6;

  function renderStars(count) {
    const stars = document.createElement("span");
    stars.className = "profile-stars";
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", count + " / 5");
    for (let i = 0; i < 5; i += 1) {
      const star = window.iconModule.renderIcon("star-filled");
      if (i < count) star.classList.add("is-on");
      stars.appendChild(star);
    }
    return stars;
  }

  function renderMedallion(badge, state) {
    const medallion = document.createElement("span");
    medallion.className = "profile-medallion profile-medallion--" + state;
    medallion.appendChild(window.iconModule.renderIcon(state === "locked" ? "lock" : badge.icon));
    return medallion;
  }

  function renderMiniTrack(percent) {
    const track = document.createElement("span");
    track.className = "profile-mini-track";
    const fill = document.createElement("span");
    fill.className = "profile-mini-fill";
    fill.style.width = percent + "%";
    track.appendChild(fill);
    return track;
  }

  function openDetail(badge) {
    const t = window.i18n.t;
    const info = window.profileLogic.badgeState(badge);
    const content = document.createElement("div");
    content.className = "profile-badge-detail";

    const description = document.createElement("p");
    description.textContent = badge.description;

    const starsRow = document.createElement("div");
    starsRow.className = "profile-badge-detail-stars";
    const starsText = document.createElement("span");
    starsText.textContent = t("profile.badge_stars").replace("{n}", badge.stars);
    starsRow.append(renderStars(badge.stars), starsText);

    const status = document.createElement("p");
    status.className = "profile-badge-detail-status";
    const next = t("profile.badge_next").replace("{n}", info.remaining);
    if (info.state === "max") status.textContent = t("profile.badge_max");
    else if (info.state === "locked") status.textContent = t("profile.badge_locked") + " " + next;
    else status.textContent = next;

    const family = document.createElement("p");
    family.className = "profile-hint";
    family.textContent = t(badge.family === "season_end" ? "profile.family_season_end" : "profile.family_permanent");
    const reward = document.createElement("p");
    reward.className = "profile-hint";
    reward.textContent = t("profile.badge_reward");

    content.append(
      renderMedallion(badge, info.state),
      description,
      family,
      starsRow,
      status,
      renderMiniTrack(info.state === "max" ? 100 : info.percent),
      reward
    );
    window.bottomSheetModule.showBottomSheet({ title: badge.name, content: content });
  }

  function renderBadgeTile(badge) {
    const info = window.profileLogic.badgeState(badge);
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "profile-badge profile-badge--" + info.state;

    const name = document.createElement("span");
    name.className = "profile-badge-name";
    name.textContent = badge.name;

    tile.append(
      renderMedallion(badge, info.state),
      name,
      renderStars(badge.stars),
      renderMiniTrack(info.state === "max" ? 100 : info.percent)
    );
    tile.addEventListener("click", function () {
      openDetail(badge);
    });
    return tile;
  }

  function renderGrid(badges) {
    const grid = document.createElement("div");
    grid.className = "profile-badge-grid";
    badges.forEach(function (badge) {
      grid.appendChild(renderBadgeTile(badge));
    });
    return grid;
  }

  function renderBadges(data) {
    const t = window.i18n.t;
    const badges = data.badges || [];
    const summary = window.profileLogic.badgeSummary(badges);

    const headerRight = document.createElement("div");
    headerRight.className = "profile-badges-header-right";
    const count = document.createElement("span");
    count.className = "profile-hint";
    count.textContent = t("profile.badges_count")
      .replace("{earned}", summary.earned)
      .replace("{total}", summary.total);

    let card = null;
    const toggle = window.textButtonModule.renderTextButton({
      label: t("profile.badges_all"),
      onClick: function () {
        const expanded = card.classList.toggle("is-expanded");
        toggle.querySelector("span").textContent = t(expanded ? "profile.badges_less" : "profile.badges_all");
      },
    });
    headerRight.append(count, toggle);

    const content = document.createElement("div");
    content.className = "profile-badges-content";
    content.appendChild(renderGrid(badges.slice(0, FIRST_ROW_COUNT)));
    const more = document.createElement("div");
    more.className = "profile-badge-more";
    const moreInner = document.createElement("div");
    moreInner.className = "profile-badge-more-inner";
    moreInner.appendChild(renderGrid(badges.slice(FIRST_ROW_COUNT)));
    more.appendChild(moreInner);
    content.appendChild(more);

    if ((data.specials || []).length) {
      const specials = document.createElement("div");
      specials.className = "profile-specials";
      const specialsTitle = document.createElement("p");
      specialsTitle.className = "profile-hint";
      specialsTitle.textContent = t("profile.specials_title");
      const list = document.createElement("div");
      list.className = "profile-specials-list";
      data.specials.forEach(function (s) {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "profile-special";
        const label = document.createElement("span");
        label.textContent = s.name;
        item.append(renderMedallion({ icon: s.icon }, "max"), label);
        item.addEventListener("click", function () {
          const text = document.createElement("p");
          text.textContent = s.description;
          window.bottomSheetModule.showBottomSheet({ title: s.name, content: text });
        });
        list.appendChild(item);
      });
      specials.append(specialsTitle, list);
      content.appendChild(specials);
    }

    card = window.cardModule.renderCard({
      icon: "trophy",
      title: t("profile.badges_title"),
      headerRight: headerRight,
      content: content,
    });
    return card;
  }

  window.profileSections.renderBadges = renderBadges;
  window.profileSections.renderStars = renderStars;
})();

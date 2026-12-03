// Profile section: professions card (6 professions, 1-5 stars each, restart every season).
// Adds window.profileSections.renderProfessions(data).

window.profileSections = window.profileSections || {};

(function () {
  function renderMiniTrack(percent) {
    const track = document.createElement("span");
    track.className = "profile-mini-track";
    const fill = document.createElement("span");
    fill.className = "profile-mini-fill";
    fill.style.width = percent + "%";
    track.appendChild(fill);
    return track;
  }

  function renderRow(p, state) {
    const t = window.i18n.t;
    const row = document.createElement("div");
    row.className = "profile-profession";

    const kind = state.stars === 0 ? "locked" : state.stars >= 5 ? "max" : "progress";
    const medallion = document.createElement("span");
    medallion.className = "profile-medallion profile-medallion--" + kind;
    medallion.appendChild(window.iconModule.renderIcon(state.stars === 0 ? "lock" : p.icon));

    const name = document.createElement("span");
    name.className = "profile-profession-name";
    name.textContent = p.name;

    const hint = document.createElement("p");
    hint.className = "profile-hint profile-profession-hint";
    hint.textContent =
      state.next === null ? t("profile.badge_max") : t("profile.professions_next").replace("{n}", state.remaining);

    const stars = window.profileSections.renderStars(state.stars);
    stars.classList.add("profile-profession-stars");

    row.append(medallion, name, stars, hint, renderMiniTrack(state.percent));
    return row;
  }

  function renderProfessions(data) {
    const t = window.i18n.t;
    const professions = data.professions || [];
    if (professions.length === 0) return null;

    let totalStars = 0;
    const list = document.createElement("div");
    list.className = "profile-professions";
    professions.forEach(function (p) {
      const state = window.profileLogic.professionState(p.points);
      totalStars += state.stars;
      list.appendChild(renderRow(p, state));
    });

    const note = document.createElement("p");
    note.className = "profile-hint";
    note.textContent = t("profile.professions_hint");
    list.appendChild(note);

    const total = document.createElement("span");
    total.className = "profile-hint";
    total.textContent = t("profile.professions_total").replace("{n}", totalStars);

    return window.cardModule.renderCard({
      icon: "sparkles",
      title: t("profile.professions_title"),
      headerRight: total,
      content: list,
    });
  }

  window.profileSections.renderProfessions = renderProfessions;
})();

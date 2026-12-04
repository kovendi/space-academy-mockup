// Profile section: horizontally scrolling rank tiles.
// Adds window.profileSections.renderRanks(profile).

window.profileSections = window.profileSections || {};

(function () {
  function rankLabel(rank, player) {
    const t = window.i18n.t;
    switch (rank.id) {
      case "season":
        return t("profile.rank_season");
      case "all_time":
        return t("profile.rank_all_time");
      case "category_season":
        return t("profile.rank_category_season").replace("{category}", player.category);
      case "category_all_time":
        return t("profile.rank_category_all_time").replace("{category}", player.category);
      case "role":
        return t("profile.rank_role").replace("{role}", rank.role);
      default:
        return "";
    }
  }

  // Deep link: the tile opens the board it stands for (the mock has no category filter).
  function leaderboardQuery(rank) {
    const period = rank.id === "all_time" || rank.id === "category_all_time" ? "all" : "season";
    const query = "scope=players&period=" + period;
    return rank.id === "role" ? query + "&role=" + encodeURIComponent(rank.role) : query;
  }

  function renderTrend(rank) {
    const t = window.i18n.t;
    const trend = window.profileLogic.trendOf(rank.previous, rank.place);
    const row = document.createElement("span");
    row.className = "profile-rank-trend profile-rank-trend--" + trend.dir;
    if (trend.dir === "up") {
      row.appendChild(window.iconModule.renderIcon("arrow-up"));
      row.appendChild(document.createTextNode(t("profile.trend_up").replace("{n}", trend.amount)));
    } else if (trend.dir === "down") {
      row.appendChild(window.iconModule.renderIcon("arrow-down"));
      row.appendChild(document.createTextNode(t("profile.trend_down").replace("{n}", trend.amount)));
    } else {
      row.appendChild(document.createTextNode(t("profile.trend_same")));
    }
    return row;
  }

  function renderTile(rank, player, index) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "profile-rank-tile";
    if (rank.id === "season" && index === 0) tile.classList.add("profile-rank-tile--lead");

    const label = document.createElement("span");
    label.className = "profile-rank-label";
    label.textContent = rankLabel(rank, player);

    const place = document.createElement("span");
    place.className = "profile-rank-place";
    place.textContent = window.profileLogic.formatPlace(rank.place);

    tile.append(label, place, renderTrend(rank));
    tile.addEventListener("click", function () {
      window.pageTransition.go("../leaderboard/leaderboard.html?" + leaderboardQuery(rank));
    });
    return tile;
  }

  function renderRanks(data) {
    const t = window.i18n.t;
    const section = document.createElement("section");
    section.className = "profile-ranks-section";

    const head = document.createElement("div");
    head.className = "profile-section-head";
    const title = document.createElement("h3");
    title.className = "profile-section-title";
    title.textContent = t("profile.ranks_title");
    head.appendChild(title);
    section.appendChild(head);

    if (!data.ranks || data.ranks.length === 0) {
      const hint = document.createElement("p");
      hint.className = "profile-hint";
      hint.textContent = t("profile.ranks_empty");
      section.appendChild(hint);
      return section;
    }

    const scroller = document.createElement("div");
    scroller.className = "profile-ranks";
    data.ranks.forEach(function (rank, index) {
      scroller.appendChild(renderTile(rank, data.player, index));
    });
    section.appendChild(scroller);
    return section;
  }

  window.profileSections.renderRanks = renderRanks;
})();

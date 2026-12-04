// Leaderboard bottom sheets: a player's or a crew's public card. Attaches window.leaderboardSheet.show.
(function () {
  const t = window.i18n.t;
  const parts = window.crewParts;
  const el = parts.el;
  const fill = parts.fill;

  function stat(value, label) {
    const item = el("div", "crew-stat");
    item.appendChild(el("b", "crew-stat-value", value));
    item.appendChild(el("span", "crew-stat-label", label));
    return item;
  }

  function stats(entry) {
    const row = el("div", "crew-stats");
    row.appendChild(stat(fill(t("leaderboard.place"), { place: entry.place }), t("leaderboard.sheet_place")));
    row.appendChild(stat(parts.number(entry.seasonPoints), t("leaderboard.sheet_season")));
    row.appendChild(stat(parts.number(entry.totalPoints), t("leaderboard.sheet_total")));
    return row;
  }

  function playerBody(entry) {
    const body = el("div", "crew-detail");
    const head = el("div", "crew-detail-head");
    head.appendChild(parts.avatar(entry.avatar, "lg"));
    const id = el("div", "crew-detail-id");
    const name = el("h2", "crew-detail-name", entry.name);
    if (entry.isMe) name.appendChild(parts.tag(t("leaderboard.you"), "me"));
    id.appendChild(name);
    id.appendChild(el("span", "crew-hint", entry.crewName || t("leaderboard.sheet_no_crew")));
    head.appendChild(id);
    body.appendChild(head);
    body.appendChild(stats(entry));
    if (entry.strengths.length) {
      body.appendChild(parts.sectionHead(t("leaderboard.sheet_strengths")));
      body.appendChild(parts.strengthChips(entry.strengths, 3));
    }
    return body;
  }

  function crewBody(entry, goCrews) {
    const body = el("div", "crew-detail");
    const head = el("div", "crew-detail-head");
    head.appendChild(parts.flag(entry.flag, "lg"));
    const id = el("div", "crew-detail-id");
    const name = el("h2", "crew-detail-name", entry.name);
    if (entry.isMe) name.appendChild(parts.tag(t("leaderboard.you"), "me"));
    id.appendChild(name);
    if (entry.subtitle) id.appendChild(el("span", "crew-hint", entry.subtitle));
    id.appendChild(parts.avatarStack(entry.avatars, "sm"));
    head.appendChild(id);
    body.appendChild(head);
    body.appendChild(stats(entry));
    body.appendChild(parts.sectionHead(t("leaderboard.sheet_members"), el("span", "crew-hint", fill(t("leaderboard.sheet_members_count"), { n: entry.memberCount, limit: entry.limit }))));
    const list = el("div", "crew-roster");
    entry.roster.forEach((person) => list.appendChild(parts.rosterRow(person)));
    body.appendChild(list);
    if (entry.isMe) return body;
    body.appendChild(window.buttonModule.renderButton({ label: t("leaderboard.sheet_open_crew"), variant: "secondary", onClick: goCrews }));
    return body;
  }

  function show(entry, goCrews) {
    return window.bottomSheetModule.showBottomSheet({
      title: entry.name,
      content: entry.kind === "crew" ? crewBody(entry, goCrews) : playerBody(entry),
    });
  }

  window.leaderboardSheet = { show };
})();

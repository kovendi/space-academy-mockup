// Crew detail: what a crew looks like to someone who might join (header, stats, what
// the player would bring, team strengths, roster) and the bottom sheet with the apply
// button. Attaches window.crewDetail.
(function () {
  const t = window.i18n.t;
  const parts = window.crewParts;
  const el = parts.el;

  function renderHeader(crew) {
    const head = el("div", "crew-detail-head");
    head.appendChild(parts.flag(crew.flag, "lg"));
    const text = el("div", "crew-detail-id");
    text.appendChild(el("h2", "crew-detail-name", crew.name));
    const subtitle = parts.subtitle(crew);
    if (subtitle) text.appendChild(el("span", "crew-hint", subtitle));
    text.appendChild(parts.avatarStack(crew.roster.slice(0, 5).map((p) => p.avatar), "sm"));
    head.appendChild(text);
    return head;
  }

  function stat(value, label) {
    const item = el("div", "crew-stat");
    item.appendChild(el("b", "crew-stat-value", value));
    item.appendChild(el("span", "crew-stat-label", label));
    return item;
  }

  function renderStats(crew) {
    const row = el("div", "crew-stats");
    row.appendChild(stat(parts.number(crew.seasonPoints), t("crew.stat_season")));
    row.appendChild(stat(parts.fill(t("crew.rank"), { rank: crew.rank }), t("crew.stat_rank")));
    row.appendChild(stat(crew.roster.length + " / " + crew.limit, t("crew.roster_title")));
    return row;
  }

  function renderFit(crew) {
    const box = el("div", "crew-fit");
    box.appendChild(window.iconModule.renderIcon("sparkles"));
    const text = el("div", "crew-fit-text");
    text.appendChild(el("b", "", t("crew.fit_title")));
    if (crew.fit.length) {
      crew.fit.slice(0, 2).forEach((f) => text.appendChild(el("span", "", parts.fill(t("crew.fit_line"), { topic: f.name, score: f.score }))));
    } else {
      text.appendChild(el("span", "", t("crew.fit_none")));
    }
    box.appendChild(text);
    return box;
  }

  function renderRoster(crew) {
    const list = el("div", "crew-roster");
    crew.roster.forEach((person) => list.appendChild(parts.rosterRow(person)));
    return list;
  }

  // `action` is the node placed right under the stats (apply button or a status note).
  function renderBody(crew, action) {
    const body = el("div", "crew-detail");
    body.appendChild(renderHeader(crew));
    body.appendChild(renderStats(crew));
    if (action) body.appendChild(action);
    body.appendChild(renderFit(crew));
    body.appendChild(parts.sectionHead(t("crew.team_title")));
    body.appendChild(parts.teamStrengths(crew));
    body.appendChild(parts.sectionHead(t("crew.roster_title")));
    body.appendChild(renderRoster(crew));
    return body;
  }

  function showCrewSheet(crew, { onApplied }) {
    const applyArea = el("div", "crew-apply");
    let sheet = null;
    if (crew.seatsFree <= 0) {
      applyArea.appendChild(parts.tag(t("crew.detail_full"), "full"));
    } else {
      const button = window.buttonModule.renderButton({
        label: t("crew.detail_apply"),
        iconNode: window.iconModule.renderIcon("send"),
        onClick: () => {
          window.buttonModule.setButtonLoading(button, true);
          window.mockNetwork.delay().then(() => {
            window.storage.applyToCrew(crew.id);
            sheet.close();
            window.toastModule.showToast({ message: parts.fill(t("crew.applied_toast"), { name: crew.name }), icon: "check" });
            onApplied();
          });
        },
      });
      applyArea.appendChild(button);
      applyArea.appendChild(el("p", "crew-hint", t("crew.detail_one_only")));
    }
    sheet = window.bottomSheetModule.showBottomSheet({ title: crew.name, content: renderBody(crew, applyArea) });
  }

  window.crewDetail = { renderBody, showCrewSheet };
})();

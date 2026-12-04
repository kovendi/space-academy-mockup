// Crew home (the player is a member or the leader): launch overlay, hero with seats and
// weekly goal, applicants (leader), members, team strengths, invite, tools.
// Attaches window.crewHome.
(function () {
  const t = window.i18n.t;
  const parts = window.crewParts;
  const el = parts.el;
  const SEAT_SLOTS = 8;

  function renderSeats(crew, onInvite) {
    const seats = el("div", "crew-seats");
    const shown = Math.min(crew.limit, SEAT_SLOTS);
    for (let i = 0; i < shown; i++) {
      const person = crew.roster[i];
      if (person) {
        seats.appendChild(parts.avatar(person.avatar, "md"));
        continue;
      }
      const seat = el("button", "crew-seat");
      seat.type = "button";
      seat.setAttribute("aria-label", t("crew.invite_seat"));
      seat.appendChild(window.iconModule.renderIcon("plus"));
      seat.addEventListener("click", onInvite);
      seats.appendChild(seat);
    }
    if (crew.limit > shown) seats.appendChild(el("span", "crew-hint", "+" + (crew.limit - shown)));
    return seats;
  }

  function renderHero(crew, me, onInvite) {
    const hero = el("section", "crew-hero theme-dark");
    const top = el("div", "crew-detail-head");
    top.appendChild(parts.flag(crew.flag, "lg"));
    const id = el("div", "crew-detail-id");
    id.appendChild(el("h2", "crew-detail-name", crew.name));
    const subtitle = parts.subtitle(crew);
    if (subtitle) id.appendChild(el("span", "crew-hero-text", subtitle));
    id.appendChild(el("span", "crew-hero-text", parts.fill(t("crew.rank_long"), { rank: crew.rank })));
    top.appendChild(id);
    hero.appendChild(top);
    hero.appendChild(renderSeats(crew, onInvite));
    const points = el("div", "crew-hero-points");
    const value = el("b", "crew-hero-value", "0");
    points.appendChild(value);
    points.appendChild(el("span", "crew-hero-text", t("crew.stat_season")));
    hero.appendChild(points);
    window.motion.countUp(value, crew.seasonPoints, (v) => parts.number(Math.round(v)));
    hero.appendChild(
      window.progressBarModule.renderProgressBar({
        label: t("crew.weekly_title"),
        valueText: parts.fill(t("crew.weekly_value"), { n: parts.number(crew.weeklyPoints), goal: parts.number(crew.weeklyGoal) }),
        percent: Math.min(100, Math.round((crew.weeklyPoints / crew.weeklyGoal) * 100)),
        layout: "stacked",
        color: "primary",
      }),
    );
    hero.appendChild(el("p", "crew-hero-text", parts.fill(t("crew.weekly_you"), { n: parts.number(Math.round(me.seasonPoints * 0.15)) })));
    return hero;
  }

  function renderMembers(crew, isLeader, onMember) {
    const section = el("section", "crew-section");
    section.appendChild(parts.sectionHead(t("crew.members_title"), el("span", "crew-hint", crew.roster.length + " / " + crew.limit)));
    const list = el("div", "crew-roster");
    crew.roster.forEach((person) => {
      const share = Math.round((person.seasonPoints / crew.seasonPoints) * 100);
      const manageable = isLeader && !person.isMe;
      list.appendChild(parts.rosterRow(person, { share, onSelect: manageable ? () => onMember(person) : null }));
    });
    section.appendChild(list);
    return section;
  }

  function renderStrengths(crew) {
    const section = el("section", "crew-section");
    section.appendChild(parts.sectionHead(t("crew.team_title")));
    section.appendChild(parts.teamStrengths(crew));
    return section;
  }

  function renderTools(crew, isLeader, actions) {
    const items = isLeader
      ? [
          { icon: "edit", title: t("crew.edit"), description: t("crew.edit_desc"), onSelect: actions.edit },
          { icon: "trash", title: t("crew.disband"), tone: "danger", onSelect: actions.disband },
        ]
      : [{ icon: "logout", title: t("crew.leave"), tone: "danger", onSelect: actions.leave }];
    return window.menuListModule.renderMenuList([{ title: isLeader ? t("crew.tools_title") : "", items }]);
  }

  function renderHome({ crew, state, applicants, actions }) {
    const isLeader = state.status === "leader";
    const me = crew.roster.find((p) => p.isMe);
    const feed = el("div", "crew-feed crew-feed--home");
    if (state.celebrate) window.crewLaunch.show({ kind: state.celebrate, crew, me });
    const invite = window.crewInvite.renderInvite({ isLeader, onNewLink: actions.reload });
    feed.appendChild(renderHero(crew, me, () => invite.scrollIntoView({ behavior: "smooth", block: "center" })));
    if (isLeader) {
      feed.appendChild(window.crewApplicants.renderApplicants({ crew, applicants, onChanged: actions.reload }));
    }
    feed.appendChild(renderMembers(crew, isLeader, actions.member));
    feed.appendChild(renderStrengths(crew));
    feed.appendChild(invite);
    feed.appendChild(renderTools(crew, isLeader, actions));
    return feed;
  }

  window.crewHome = { renderHome };
})();

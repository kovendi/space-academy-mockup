// Crew browse view (the player has no crew): hero with the three steps and the
// "found a crew" button, search, sort and the crew list. Attaches window.crewBrowse.
(function () {
  const t = window.i18n.t;
  const parts = window.crewParts;
  const el = parts.el;

  function renderHero(onCreate) {
    const hero = el("section", "crew-hero theme-dark");
    hero.appendChild(el("h2", "crew-hero-title", t("crew.hero_title")));
    hero.appendChild(el("p", "crew-hero-text", t("crew.hero_text")));
    const steps = el("ol", "crew-steps");
    ["crew.step_1", "crew.step_2", "crew.step_3"].forEach((key, index) => {
      const step = el("li", "crew-step");
      step.appendChild(el("span", "crew-step-number", String(index + 1)));
      step.appendChild(el("span", "crew-step-label", t(key)));
      steps.appendChild(step);
    });
    hero.appendChild(steps);
    hero.appendChild(
      window.buttonModule.renderButton({
        label: t("crew.create_cta"),
        iconNode: window.iconModule.renderIcon("plus"),
        onClick: onCreate,
      }),
    );
    return hero;
  }

  // The two crews where the player would add the biggest new strength.
  function bestMatches(crews) {
    return crews
      .filter((c) => c.seatsFree > 0 && c.fit.length)
      .sort((a, b) => b.fit[0].score - b.fit[0].teamBest - (a.fit[0].score - a.fit[0].teamBest))
      .slice(0, 2)
      .map((c) => c.id);
  }

  function renderRow(crew, isMatch, onOpen) {
    const row = el("button", "crew-row");
    row.type = "button";
    row.appendChild(parts.flag(crew.flag, "md"));

    const main = el("span", "crew-row-main");
    const name = el("span", "crew-row-name");
    name.appendChild(el("span", "crew-row-title", crew.name));
    if (crew.seatsFree <= 0) name.appendChild(parts.tag(t("crew.full"), "full"));
    else if (isMatch) name.appendChild(parts.tag(parts.fill(t("crew.match"), { topic: crew.fit[0].name }), "match"));
    main.appendChild(name);
    const subtitle = parts.subtitle(crew);
    if (subtitle) main.appendChild(el("span", "crew-row-sub", subtitle));
    const members = el("span", "crew-row-members");
    members.appendChild(parts.avatarStack(crew.roster.slice(0, 4).map((p) => p.avatar), "sm"));
    members.appendChild(el("span", "", parts.fill(t("crew.members_count"), { n: crew.roster.length, limit: crew.limit })));
    main.appendChild(members);
    main.appendChild(parts.strengthChips(crew.teamStrengths, 2));
    row.appendChild(main);

    const side = el("span", "crew-row-side");
    side.appendChild(el("b", "", parts.fill(t("crew.points"), { n: parts.number(crew.seasonPoints) })));
    side.appendChild(el("span", "crew-row-rank", parts.fill(t("crew.rank"), { rank: crew.rank })));
    side.appendChild(window.iconModule.renderIcon("chevron-right"));
    row.appendChild(side);
    row.addEventListener("click", () => onOpen(crew));
    return row;
  }

  const SORTERS = {
    new: (a, b) => b.order - a.order,
    name: (a, b) => a.name.localeCompare(b.name),
    size: (a, b) => b.roster.length - a.roster.length,
  };

  function matches(crew, query) {
    const text = [crew.name, crew.school, crew.className].join(" ").toLowerCase();
    return text.indexOf(query.toLowerCase()) >= 0;
  }

  function renderBrowse({ crews, onOpen, onCreate }) {
    const root = el("div", "crew-feed crew-feed--browse");
    root.appendChild(renderHero(onCreate));
    const matchIds = bestMatches(crews);
    const state = { query: "", sort: "new" };
    const list = el("div", "crew-list");
    const count = el("p", "crew-hint");

    function paint() {
      const shown = crews.filter((c) => matches(c, state.query)).sort(SORTERS[state.sort]);
      list.replaceChildren();
      count.textContent = parts.fill(t("crew.count"), { n: shown.length });
      if (!shown.length) {
        list.appendChild(
          window.stateViewModule.renderStateView({
            icon: "search",
            title: t("crew.search_empty_title"),
            message: t("crew.search_empty_message"),
            actionLabel: t("crew.create_cta"),
            onAction: onCreate,
          }),
        );
        return;
      }
      shown.forEach((crew) => list.appendChild(renderRow(crew, matchIds.indexOf(crew.id) >= 0, onOpen)));
      window.motion.stagger(list);
    }

    root.appendChild(
      window.searchFieldModule.renderSearchField({
        id: "crew-search",
        label: t("crew.search_label"),
        placeholder: t("crew.search_placeholder"),
        minChars: 1,
        onSearch: (query) => {
          state.query = query;
          paint();
        },
      }),
    );
    root.appendChild(
      window.chipsModule.renderChips({
        variant: "segmented",
        ariaLabel: t("crew.sort_label"),
        activeId: state.sort,
        items: [
          { id: "new", label: t("crew.sort_new"), icon: "clock" },
          { id: "name", label: t("crew.sort_name"), icon: "sort-az-outline" },
          { id: "size", label: t("crew.sort_size"), icon: "users-outline" },
        ],
        onChange: (id) => {
          state.sort = id;
          paint();
        },
      }),
    );
    root.appendChild(count);
    root.appendChild(list);
    paint();
    return root;
  }

  window.crewBrowse = { renderBrowse };
})();

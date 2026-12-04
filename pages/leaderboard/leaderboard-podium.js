// Leaderboard section: the "Top 3" podium and the player's standing card.
// Attaches window.leaderboardPodium.{renderPodium, renderStanding}.
(function () {
  const t = window.i18n.t;
  const parts = window.crewParts;
  const el = parts.el;
  const fill = parts.fill;
  const number = parts.number;

  function figure(entry, size) {
    return entry.kind === "crew" ? parts.flag(entry.flag, size) : parts.avatar(entry.avatar, size);
  }

  // One podium column: crown (1st), figure, name, points, then the step block.
  function column(entry, onSelect) {
    const col = el("button", `lb-pod lb-pod--${entry.place}`);
    col.type = "button";
    col.setAttribute("aria-label", fill(t("leaderboard.open"), { name: entry.name }));
    col.addEventListener("click", () => onSelect(entry));
    if (entry.isMe) col.classList.add("lb-pod--me");

    if (entry.place === 1) {
      const crown = el("span", "lb-pod-crown");
      crown.appendChild(window.iconModule.renderIcon("trophy"));
      col.appendChild(crown);
    }
    const holder = el("span", "lb-pod-figure");
    holder.appendChild(figure(entry, "lg"));
    col.appendChild(holder);
    col.appendChild(el("span", "lb-pod-name", entry.name));
    if (entry.isMe) col.appendChild(parts.tag(t("leaderboard.you"), "me"));
    const points = el("b", "lb-pod-points", "0");
    window.motion.countUp(points, entry.points, (v) => number(Math.round(v)), { fromRatio: 0.7 });
    col.appendChild(points);
    const step = el("span", "lb-pod-step");
    step.appendChild(el("span", "lb-pod-place", String(entry.place)));
    col.appendChild(step);
    return col;
  }

  function renderPodium(entries, onSelect) {
    const top = entries.slice(0, 3);
    if (!top.length) return null;
    const section = el("section", "lb-podium");
    section.setAttribute("aria-label", t("leaderboard.podium_title"));
    // Classic podium order: 2nd, 1st, 3rd.
    [top[1], top[0], top[2]].filter(Boolean).forEach((entry) => section.appendChild(column(entry, onSelect)));
    return section;
  }

  function standingText(me) {
    if (me.next) return fill(t("leaderboard.standing_next"), { n: number(me.next.gap), name: me.next.name });
    if (me.lead != null) return fill(t("leaderboard.standing_first"), { n: number(me.lead) });
    return t("leaderboard.standing_alone");
  }

  // "Where am I" card: place, points, and the distance to the next place.
  function renderStanding(data, goCrews) {
    const crewScope = data.scope === "crews";
    if (!data.me) {
      if (!crewScope) return renderMissing(data);
      return renderNoCrew(goCrews);
    }
    const me = data.me;
    const card = el("section", "lb-standing");
    const top = el("div", "lb-standing-top");
    const place = el("span", "lb-standing-place");
    place.appendChild(el("small", "", crewScope ? t("leaderboard.standing_crew_title") : t("leaderboard.standing_title")));
    const value = el("b", "", "");
    window.motion.countUp(value, me.place, (v) => fill(t("leaderboard.place"), { place: Math.round(v) }), { fromRatio: 1.6 });
    place.appendChild(value);
    top.appendChild(place);
    const info = el("span", "lb-standing-info");
    info.appendChild(el("b", "", fill(t("leaderboard.points"), { n: number(me.points) })));
    info.appendChild(el("span", "", standingText(me)));
    top.appendChild(info);
    card.appendChild(top);
    if (me.next) {
      card.appendChild(
        window.progressBarModule.renderProgressBar({
          label: fill(t("leaderboard.standing_progress"), { place: me.next.place }),
          valueText: number(me.points) + " / " + number(me.next.points),
          percent: window.leaderboardLogic.gapPercent(me),
          layout: "stacked",
          color: "primary",
        }),
      );
    }
    return card;
  }

  function renderNoCrew(goCrews) {
    const card = el("section", "lb-standing lb-standing--note");
    card.appendChild(el("b", "", t("leaderboard.no_crew_title")));
    card.appendChild(el("span", "lb-note-text", t("leaderboard.no_crew_message")));
    card.appendChild(window.buttonModule.renderButton({ label: t("leaderboard.no_crew_cta"), variant: "secondary", onClick: goCrews }));
    return card;
  }

  function renderMissing() {
    const card = el("section", "lb-standing lb-standing--note");
    card.appendChild(el("b", "", t("leaderboard.no_role_title")));
    card.appendChild(el("span", "lb-note-text", t("leaderboard.no_role_message")));
    return card;
  }

  window.leaderboardPodium = { renderPodium, renderStanding };
})();

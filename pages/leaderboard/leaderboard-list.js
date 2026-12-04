// Leaderboard section: ranked rows from place 4 down, with movement arrows.
// Attaches window.leaderboardList.renderList.
(function () {
  const t = window.i18n.t;
  const parts = window.crewParts;
  const el = parts.el;
  const fill = parts.fill;

  function trend(entry) {
    const dir = window.leaderboardLogic.trendOf(entry.movement);
    const node = el("span", `lb-trend lb-trend--${dir}`);
    const amount = Math.abs(entry.movement);
    if (dir === "same") {
      node.appendChild(document.createTextNode("–"));
      node.setAttribute("aria-label", t("leaderboard.trend_same"));
    } else {
      node.appendChild(window.iconModule.renderIcon(dir === "up" ? "arrow-up" : "arrow-down"));
      node.appendChild(document.createTextNode(String(amount)));
      node.setAttribute("aria-label", fill(t(dir === "up" ? "leaderboard.trend_up" : "leaderboard.trend_down"), { n: amount }));
    }
    return node;
  }

  function subline(entry) {
    if (entry.kind === "crew") return entry.subtitle || fill(t("leaderboard.sheet_members_count"), { n: entry.memberCount, limit: entry.limit });
    return entry.crewName;
  }

  function row(entry, onSelect) {
    const node = el("button", "lb-row");
    node.type = "button";
    node.dataset.id = entry.id;
    node.setAttribute("aria-label", fill(t("leaderboard.open"), { name: entry.name }));
    if (entry.isMe) node.classList.add("lb-row--me");
    node.addEventListener("click", () => onSelect(entry));

    node.appendChild(el("span", "lb-row-place", String(entry.place)));
    node.appendChild(entry.kind === "crew" ? parts.flag(entry.flag, "sm") : parts.avatar(entry.avatar, "md"));
    const text = el("span", "lb-row-text");
    const name = el("span", "lb-row-name");
    name.appendChild(el("span", "lb-row-nick", entry.name));
    if (entry.isMe) name.appendChild(parts.tag(t("leaderboard.you"), "me"));
    text.appendChild(name);
    const sub = subline(entry);
    if (sub) text.appendChild(el("span", "lb-row-sub", sub));
    node.appendChild(text);
    const end = el("span", "lb-row-end");
    end.appendChild(el("b", "", parts.number(entry.points)));
    end.appendChild(trend(entry));
    node.appendChild(end);
    return node;
  }

  function renderList(entries, onSelect) {
    const rest = entries.slice(3);
    if (!rest.length) return null;
    const section = el("section", "lb-list");
    section.appendChild(parts.sectionHead(t("leaderboard.rest_title")));
    const list = el("div", "lb-rows");
    rest.forEach((entry) => list.appendChild(row(entry, onSelect)));
    section.appendChild(list);
    window.motion.stagger(list);
    return section;
  }

  window.leaderboardList = { renderList };
})();

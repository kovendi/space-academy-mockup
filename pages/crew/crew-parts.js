// Crew building blocks shared by the crew pages: avatar, avatar stack, flag, strength
// chips, team strength bars and roster rows. Attaches window.crewParts.
(function () {
  const t = window.i18n.t;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function fill(template, values) {
    return Object.keys(values).reduce((text, key) => text.replace("{" + key + "}", values[key]), template);
  }

  function number(value) {
    return Number(value).toLocaleString(document.documentElement.lang);
  }

  function avatar(av, size) {
    const node = el("span", `crew-avatar crew-avatar--${size} crew-avatar--${av.background}`, av.character);
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  function avatarStack(avatars, size) {
    const stack = el("span", "crew-avatar-stack");
    avatars.forEach((av) => stack.appendChild(avatar(av, size || "sm")));
    return stack;
  }

  function flag(layers, size) {
    const node = el("span", `crew-flag crew-flag--${size} crew-flag--base-${layers.base} crew-flag--pattern-${layers.pattern}`);
    node.setAttribute("aria-hidden", "true");
    node.appendChild(el("span", "crew-flag-emblem", layers.emblem));
    return node;
  }

  function subtitle(crew) {
    return [crew.school, crew.className].filter(Boolean).join(" · ");
  }

  function strengthChips(strengths, limit) {
    const row = el("span", "crew-chips");
    strengths.slice(0, limit || 2).forEach((s) => {
      const chip = el("span", "crew-chip");
      chip.appendChild(document.createTextNode(s.name + " "));
      chip.appendChild(el("b", "", String(s.score)));
      row.appendChild(chip);
    });
    return row;
  }

  function tag(text, modifier) {
    return el("span", "crew-tag crew-tag--" + modifier, text);
  }

  // One person: avatar, name (+ leader / you tags), strengths and points.
  function rosterRow(person, options) {
    const opts = options || {};
    const row = el(opts.onSelect ? "button" : "div", "crew-person");
    row.dataset.person = person.id;
    if (opts.onSelect) {
      row.type = "button";
      row.addEventListener("click", opts.onSelect);
      row.setAttribute("aria-label", t("crew.member_actions") + ": " + person.nickname);
    }
    row.appendChild(avatar(person.avatar, "md"));
    const text = el("span", "crew-person-text");
    const name = el("span", "crew-person-name");
    name.appendChild(el("span", "crew-person-nick", person.nickname));
    if (person.isLeader) name.appendChild(tag("👑 " + t("crew.leader"), "leader"));
    if (person.isMe) name.appendChild(tag(t("crew.you"), "me"));
    text.appendChild(name);
    text.appendChild(strengthChips(person.strengths, 2));
    row.appendChild(text);
    const points = el("span", "crew-person-points");
    points.appendChild(el("b", "", number(person.seasonPoints)));
    points.appendChild(el("span", "", t("crew.stat_season")));
    row.appendChild(points);
    if (opts.share) {
      const bar = el("span", "crew-person-share");
      const fillEl = el("span", "crew-person-share-fill");
      fillEl.style.width = opts.share + "%";
      bar.appendChild(fillEl);
      row.appendChild(bar);
    }
    return row;
  }

  function teamStrengths(crew) {
    const box = el("div", "crew-team");
    crew.teamStrengths.forEach((s) => {
      const row = el("div", "crew-team-row");
      row.appendChild(el("span", "crew-team-name", s.name));
      const track = el("span", "crew-team-track");
      const bar = el("span", "crew-team-fill" + (s.score < 60 ? " crew-team-fill--gap" : ""));
      bar.style.width = s.score + "%";
      track.appendChild(bar);
      row.appendChild(track);
      row.appendChild(s.by ? avatar(s.by.avatar, "xs") : el("span", "crew-avatar crew-avatar--xs"));
      row.appendChild(el("b", "crew-team-score", String(s.score)));
      box.appendChild(row);
    });
    const gap = crew.teamStrengths.slice().reverse().find((s) => s.score < 60);
    if (gap) box.appendChild(el("p", "crew-hint", fill(t("crew.team_gap"), { topic: gap.name })));
    return box;
  }

  function sectionHead(title, right) {
    const head = el("div", "crew-section-head");
    head.appendChild(el("h2", "crew-section-title", title));
    if (right) head.appendChild(right);
    return head;
  }

  window.crewParts = { el, fill, number, avatar, avatarStack, flag, subtitle, strengthChips, tag, rosterRow, teamStrengths, sectionHead };
})();

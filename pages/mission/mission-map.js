// Mission page: the quiz map. A winding path climbs from the first world (bottom) to the last
// (top); every quiz is a level node, every track a world banner.
// Adds renderMap to window.missionSections.

window.missionSections = window.missionSections || {};

(function () {
  const L = window.missionLogic;
  const SVG_NS = "http://www.w3.org/2000/svg";
  const STAR_COUNT = 3;
  // Decorative planets: [share of the map height, x in %, size in px, variant].
  const DECOR = [
    [0.06, 4, 54, "blue"],
    [0.24, 98, 70, "gold"],
    [0.43, 2, 44, "gold"],
    [0.62, 97, 58, "blue"],
    [0.82, 3, 66, "gold"],
  ];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function fill(template, values) {
    return Object.keys(values).reduce((text, key) => text.replace(`{${key}}`, values[key]), template);
  }

  function place(node, vars) {
    Object.keys(vars).forEach((name) => node.style.setProperty(`--${name}`, vars[name]));
  }

  function renderDecor(height) {
    const layer = el("div", "mission-decor-layer");
    layer.setAttribute("aria-hidden", "true");
    DECOR.forEach(([share, x, size, variant]) => {
      const planet = el("span", `mission-decor mission-decor--${variant}`);
      place(planet, { x, y: Math.round(height * share), size: `${size}px` });
      layer.appendChild(planet);
    });
    return layer;
  }

  // "Still missing: 2 reads, 3 solves, 4 flawless" - or the all-clear.
  function todoText(world) {
    const t = window.i18n.t;
    const m = world.missing;
    if (!m.read && !m.solved && !m.perfect) return t("mission.world_todo_done");
    const parts = [];
    if (m.read) parts.push(fill(t("mission.todo_read"), { n: m.read }));
    if (m.solved) parts.push(fill(t("mission.todo_solved"), { n: m.solved }));
    if (m.perfect) parts.push(fill(t("mission.todo_perfect"), { n: m.perfect }));
    return `${t("mission.world_todo")} ${parts.join(" · ")}`;
  }

  function renderWorld(world, item, index) {
    const t = window.i18n.t;
    const banner = el("section", "mission-world");
    if (world.complete) banner.classList.add("mission-world--complete");
    if (world.hasCurrent) banner.classList.add("mission-world--current");
    place(banner, { y: item.y, tone: `var(--chart-${world.track.tone})`, i: index });
    banner.setAttribute("aria-label", `${t("mission.world")}: ${world.track.name}`);

    const orb = el("span", "mission-world-orb");
    if (world.complete) orb.appendChild(window.iconModule.renderIcon("check"));
    const text = el("div", "mission-world-text");
    text.append(el("span", "mission-world-kicker", t("mission.world")), el("h2", "mission-world-name", world.track.name));

    const score = el("div", "mission-world-score");
    score.append(el("span", "mission-world-percent", `${world.percent}%`), el("span", "mission-world-count", t("mission.world_percent_label")));
    banner.append(orb, text, score);
    const bar = el("div", "mission-world-bar");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", String(world.percent));
    const fillBar = el("span", "mission-world-bar-fill");
    place(fillBar, { p: world.percent });
    bar.appendChild(fillBar);
    banner.appendChild(bar);
    banner.appendChild(el("p", "mission-world-todo", todoText(world)));
    return banner;
  }

  function renderStars(quiz) {
    const row = el("div", "mission-node-stars");
    row.setAttribute("aria-hidden", "true");
    for (let i = 0; i < STAR_COUNT; i += 1) {
      const star = window.iconModule.renderIcon("star-filled");
      star.classList.add("mission-star");
      if (quiz.slots[i]) star.classList.add("mission-star--lit");
      place(star, { s: i });
      row.appendChild(star);
    }
    return row;
  }

  // Live quiz: what the player needs to know at a glance - open now (and for how long), opens at
  // the broadcast start, or closed (done with the result, or missed).
  function renderLiveMeta(quiz) {
    const t = window.i18n.t;
    const lm = window.liveModule;
    const now = Date.now();
    const meta = el("div", "mission-node-meta mission-node-meta--live");
    const pill = (text) => {
      const tag = el("span", "mission-live-pill");
      tag.append(el("span", "mission-live-dot"), el("span", "", text));
      return tag;
    };
    const result = () => el("span", "mission-node-result", fill(t("mission.result"), { correct: quiz.best, total: quiz.questions }));
    if (quiz.state === "locked") {
      meta.append(window.iconModule.renderIcon("clock"), el("span", "", fill(t("live.node_starts"), { time: lm.timeOfDay(quiz.live.opensAt, document.documentElement.lang) })));
    } else if (quiz.state === "live") {
      meta.append(pill(t("live.badge")), el("span", "", fill(t("live.node_left"), { n: lm.minutesLeft(quiz.live.closesAt - now) })));
    } else if (quiz.state === "done") {
      meta.append(result(), pill(t("live.badge")));
    } else if (quiz.missed) {
      const tag = el("span", "mission-live-missed");
      tag.append(window.iconModule.renderIcon("close"), el("span", "", t("live.node_missed")));
      meta.append(tag, el("span", "", t("live.node_closed")));
    } else {
      const tag = el("span", "mission-live-done");
      tag.append(window.iconModule.renderIcon("check"), el("span", "", t("live.node_done")));
      meta.append(tag, result());
    }
    return meta;
  }

  function renderMeta(quiz) {
    const t = window.i18n.t;
    if (quiz.isLive) return renderLiveMeta(quiz);
    const meta = el("div", "mission-node-meta");
    if (quiz.state === "locked") {
      meta.classList.add("mission-node-meta--locked");
      const reason = quiz.lockReason === "parent" ? fill(t("mission.needs_parent"), { title: quiz.parentTitle }) : fill(t("mission.opens_in"), { n: quiz.opensInDays });
      meta.append(window.iconModule.renderIcon("lock"), el("span", "", reason));
      return meta;
    }
    if (quiz.attempts.used > 0) {
      meta.appendChild(el("span", "mission-node-result", fill(t("mission.result"), { correct: quiz.best, total: quiz.questions })));
    } else {
      meta.appendChild(el("span", "", fill(t("mission.questions"), { n: quiz.questions })));
    }
    if (quiz.exam) {
      const tag = el("span", "mission-node-tag");
      tag.append(window.iconModule.renderIcon("shield"), el("span", "", t("mission.exam_tag")));
      meta.appendChild(tag);
    } else if (quiz.boss) {
      const tag = el("span", "mission-node-tag");
      tag.append(window.iconModule.renderIcon("shield"), el("span", "", t("mission.single_try")));
      meta.appendChild(tag);
    } else {
      meta.appendChild(el("span", "", fill(t("mission.tries"), { n: quiz.attempts.max })));
    }
    if (quiz.unread > 0) {
      const read = el("span", "mission-node-tag mission-node-tag--read");
      read.append(window.iconModule.renderIcon("book"), el("span", "", fill(t(quiz.unread === 1 ? "mission.unread_one" : "mission.unread_many"), { n: quiz.unread })));
      meta.appendChild(read);
    }
    return meta;
  }

  function renderAvatar(player) {
    const avatar = el("span", `mission-avatar mission-avatar--${player.avatar.background}`, player.avatar.character);
    avatar.setAttribute("aria-hidden", "true");
    return avatar;
  }

  function stateLabel(quiz) {
    const t = window.i18n.t;
    return fill(t(`mission.state_${quiz.state === "done" ? "done" : quiz.state}`), { n: quiz.stars });
  }

  function renderNode({ quiz, item, tone, index, player, onOpen }) {
    const t = window.i18n.t;
    const node = el("div", `mission-node mission-node--${quiz.state}`);
    node.classList.add(item.x >= 50 ? "mission-node--label-left" : "mission-node--label-right");
    if (quiz.boss) node.classList.add("mission-node--boss");
    place(node, { x: item.x, y: item.y, tone: quiz.isLive ? "var(--color-live)" : `var(--chart-${tone})`, i: index });
    if (quiz.isLive) node.classList.add("mission-node--event");
    node.dataset.quizId = quiz.id;
    if (quiz.parentId) node.dataset.parentId = quiz.parentId;

    const button = el("button", "mission-node-btn");
    button.type = "button";
    const ariaKey = quiz.isLive ? "live.node_aria" : "mission.level_aria";
    button.setAttribute("aria-label", fill(t(ariaKey), { n: quiz.level, title: quiz.title, state: stateLabel(quiz) }));
    button.appendChild(el("span", "mission-node-core"));
    if (quiz.isLive) {
      const mic = window.iconModule.renderIcon("mic");
      mic.classList.add("mission-node-mic");
      button.appendChild(mic);
    } else if (quiz.state === "locked") {
      const lock = window.iconModule.renderIcon("lock");
      lock.classList.add("mission-node-lock");
      button.appendChild(lock);
    } else {
      button.appendChild(el("span", "mission-node-num", String(quiz.level)));
    }
    if (quiz.state === "done" || (quiz.isLive && quiz.attempts.used > 0)) {
      const done = el("span", "mission-node-done");
      done.appendChild(window.iconModule.renderIcon("check"));
      button.appendChild(done);
    }
    if (quiz.boss) {
      const badge = el("span", "mission-node-badge");
      badge.appendChild(window.iconModule.renderIcon("shield"));
      button.appendChild(badge);
    }
    button.addEventListener("click", () => onOpen(quiz));

    const label = el("div", "mission-node-label");
    label.append(el("h3", "mission-node-title", quiz.title), renderMeta(quiz));
    label.addEventListener("click", () => onOpen(quiz));

    node.append(button, label);
    if (quiz.state !== "locked") node.appendChild(renderStars(quiz));
    if (quiz.state === "live") {
      node.appendChild(el("span", "mission-node-bubble mission-node-bubble--live", t("live.badge")));
    }
    if (quiz.state === "current") {
      node.append(el("span", "mission-node-bubble", t("mission.bubble_start")), renderAvatar(player));
    }
    return node;
  }

  function svg(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((name) => node.setAttribute(name, attrs[name]));
    return node;
  }

  // Redraws the road for the current map width (node x positions are percentages).
  function drawPath(path, width, height, nodes, levelsById) {
    path.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const points = nodes.map((n) => ({ id: n.id, parentId: n.parentId, x: (n.x * width) / 100, y: n.y }));
    const segments = L.segments(points, levelsById);
    const roads = segments.map((s) => svg("path", { d: L.curve(s.from, s.to), class: s.walked ? "mission-road mission-road--walked" : "mission-road", pathLength: "1", "data-to": s.to.id }));
    const dashes = segments.map((s) => svg("path", { d: L.curve(s.from, s.to), class: "mission-road-dash" }));
    path.replaceChildren(...roads, ...dashes);
  }

  function watchWidth(map, path, height, nodes, levelsById) {
    let drawn = 0;
    new ResizeObserver(() => {
      const width = Math.round(map.clientWidth);
      if (!width || width === drawn) return;
      drawn = width;
      drawPath(path, width, height, nodes, levelsById);
    }).observe(map);
  }

  function renderMap({ worlds, layout, levels, player, onOpen }) {
    const t = window.i18n.t;
    const map = el("section", "mission-map theme-dark");
    map.setAttribute("aria-label", t("mission.map_label"));
    place(map, { "map-height": `${layout.height}px` });
    map.appendChild(renderDecor(layout.height));

    const path = svg("svg", { class: "mission-path", "aria-hidden": "true", preserveAspectRatio: "none" });
    map.appendChild(path);

    const levelsById = Object.fromEntries(levels.map((q) => [q.id, q]));
    const toneByWorld = worlds.map((w) => w.track.tone);
    const nodes = layout.items.filter((i) => i.kind === "node");
    let nodeIndex = 0;
    layout.items.forEach((item, index) => {
      if (item.kind === "banner") {
        map.appendChild(renderWorld(worlds[item.worldIndex], item, index));
        return;
      }
      const quiz = levelsById[item.id];
      map.appendChild(renderNode({ quiz, item, tone: toneByWorld[item.worldIndex], index: nodeIndex, player, onOpen }));
      nodeIndex += 1;
    });
    watchWidth(map, path, layout.height, nodes, levelsById);
    return map;
  }

  window.missionSections.renderMap = renderMap;
})();

// Home live card: the admin's live event pinned to the top of the feed. Three looks:
//   upcoming  countdown to the start + "remind me"
//   live      LIVE pill, shared-content chips, broadcast progress + join / quiz buttons
//   quiz      the broadcast is over, the quiz window is still open
// Nothing is shown once the event is over (the live quiz stays on the mission map, grey).
// Ticks every second through mockNetwork.countdown (the only allowed timer); when the phase flips
// (e.g. the countdown reaches zero) the card re-renders by itself.
// Adds renderLive and the pill / avatar helpers to window.homeSections.

window.homeSections = window.homeSections || {};

(function () {
  const LM = window.liveModule;
  let stopTick = null;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function fill(template, values) {
    return Object.keys(values).reduce((text, key) => text.replace(`{${key}}`, values[key]), template);
  }

  function pill(phase) {
    const t = window.i18n.t;
    const label = { upcoming: "live.state_upcoming", live: "live.badge", quiz: "live.state_quiz" }[phase];
    const node = el("span", `home-live-pill home-live-pill--${phase}`);
    node.append(el("span", "home-live-dot"), el("span", "", t(label)));
    return node;
  }

  // What the event shares: a quiz, an article, or both.
  function renderShares(live) {
    const t = window.i18n.t;
    const has = LM.shares(live.contents);
    const row = el("span", "home-live-shares");
    [["quiz", "rocket", "live.content_quiz"], ["article", "book", "live.content_article"]].forEach(([kind, icon, key]) => {
      if (!has[kind]) return;
      const chip = el("span", "home-live-share");
      chip.append(window.iconModule.renderIcon(icon), el("span", "", t(key)));
      row.appendChild(chip);
    });
    return row;
  }

  function avatar(host) {
    const node = el("span", `home-live-avatar home-avatar--${host.background}`, host.initials);
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  // The dynamic part: countdown / broadcast progress / quiz window. Returns { node, update(now) }.
  function renderStatus(live, phase) {
    const t = window.i18n.t;
    const lang = document.documentElement.lang;
    const box = el("div", "home-live-status");
    if (phase === "upcoming") {
      const label = el("span", "home-live-status-label", t("live.starts_in"));
      const clock = el("span", "home-live-clock");
      const at = el("span", "home-live-status-note", fill(t("live.starts_at"), { time: LM.timeOfDay(live.startsAt, lang) }));
      box.append(label, clock, at);
      return { node: box, update: (now) => { clock.textContent = LM.clock(live.startsAt - now); } };
    }
    if (phase === "live") {
      const bar = el("div", "home-live-bar");
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
      bar.setAttribute("aria-label", t("live.badge"));
      const fillBar = el("span", "home-live-bar-fill");
      bar.appendChild(fillBar);
      const note = el("span", "home-live-status-note");
      box.append(bar, note);
      return {
        node: box,
        update: (now) => {
          const p = LM.progress(live, now);
          fillBar.style.setProperty("--p", String(p));
          bar.setAttribute("aria-valuenow", String(p));
          note.textContent = fill(t("live.broadcast_left"), { n: LM.minutesLeft(live.endsAt - now) });
        },
      };
    }
    const over = el("span", "home-live-status-label", t("live.broadcast_over"));
    const note = el("span", "home-live-status-note");
    box.append(over, note);
    return { node: box, update: (now) => { note.textContent = fill(t("live.quiz_left"), { n: LM.minutesLeft(live.quizClosesAt - now) }); } };
  }

  function renderLive(data, options = {}) {
    const live = data.live;
    if (!live) return null;
    const now = Date.now();
    const phase = LM.phase(live, now);
    if (phase === "ended") return null;
    const t = window.i18n.t;

    const card = el("section", `home-live home-live--${phase}`);
    card.setAttribute("aria-label", t("live.sheet_title"));
    const main = el("button", "home-live-main");
    main.type = "button";
    main.setAttribute("aria-label", fill(t("live.card_aria"), { title: live.title }));

    const top = el("span", "home-live-top");
    top.append(pill(phase), renderShares(live));
    top.appendChild(window.iconModule.renderIcon("chevron-right"));
    const title = el("span", "home-live-title", live.title);
    const host = el("span", "home-live-host");
    host.append(avatar(live.host), el("span", "home-live-host-name", `${live.host.name} · ${live.host.role}`));
    const status = renderStatus(live, phase);
    main.append(top, title, host, status.node);

    const reload = () => window.homeSections.reloadLive(card);
    card.appendChild(main);
    main.addEventListener("click", () => window.homeSections.showLiveSheet(live, phase));

    // Keep ticking; a flipped phase (or a finished event) swaps the card.
    if (stopTick) stopTick();
    const tick = () => {
      const at = Date.now();
      if (LM.phase(live, at) !== phase) { reload(); return; }
      status.update(at);
    };
    stopTick = window.mockNetwork.countdown(86400, tick, () => {});
    if (options.animate) window.motion.fadeIn(card);
    return card;
  }

  // Re-reads the event and swaps the card in place (no skeleton flash). Removes it when it is over.
  function reloadLive(card) {
    const live = window.storage.getLive({ fresh: window.mockNetwork.isEmptyMock() });
    const next = renderLive({ live }, { animate: false });
    if (!next) {
      if (stopTick) stopTick();
      card.remove();
      return;
    }
    next.classList.add("home-area-live");
    card.replaceWith(next);
  }

  window.homeSections.renderLive = renderLive;
  window.homeSections.reloadLive = reloadLive;
  window.homeSections.livePill = pill;
  window.homeSections.liveAvatar = avatar;
})();

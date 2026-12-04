// Full-screen launch moment shown once after a crew is founded or joined:
// sunburst rays, shockwave rings, the flag dropping in, confetti, a staggered
// title and (for joins) the waving crew mates. Attaches window.crewLaunch.
(function () {
  const t = window.i18n.t;
  const parts = window.crewParts;
  const el = parts.el;
  const CONFETTI_COUNT = 36;
  const CONFETTI_COLORS = 6;

  function renderConfetti() {
    const burst = el("div", "crew-launch-confetti");
    burst.setAttribute("aria-hidden", "true");
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      const angle = (i / CONFETTI_COUNT) * Math.PI * 2 + Math.random() * 0.4;
      const distance = 90 + Math.random() * 130;
      const piece = el("span", `crew-confetti crew-confetti--${i % CONFETTI_COLORS}`);
      piece.style.setProperty("--dx", `${Math.round(Math.cos(angle) * distance)}px`);
      piece.style.setProperty("--dy", `${Math.round(Math.sin(angle) * distance)}px`);
      piece.style.setProperty("--rot", `${Math.round(Math.random() * 720 - 360)}deg`);
      piece.style.setProperty("--delay", `${Math.round(Math.random() * 180)}ms`);
      burst.appendChild(piece);
    }
    return burst;
  }

  function renderStage(crew) {
    const stage = el("div", "crew-launch-stage");
    stage.append(el("span", "crew-launch-rays"), el("span", "crew-launch-ring"), el("span", "crew-launch-ring crew-launch-ring--late"));
    stage.appendChild(renderConfetti());
    const flag = parts.flag(crew.flag, "xl");
    flag.classList.add("crew-launch-flag");
    stage.appendChild(flag);
    return stage;
  }

  function renderMates(crew) {
    const mates = el("div", "crew-launch-mates");
    crew.roster.filter((p) => !p.isMe).slice(0, 5).forEach((p, index) => {
      const mate = parts.avatar(p.avatar, "md");
      mate.classList.add("crew-wave");
      mate.style.setProperty("--wave-index", index);
      mates.appendChild(mate);
    });
    return mates;
  }

  function show({ kind, crew, me }) {
    const panel = el("section", "crew-launch theme-dark");
    panel.appendChild(renderStage(crew));
    const titleKey = kind === "created" ? "crew.created_title" : "crew.welcome_title";
    const textKey = kind === "created" ? "crew.created_text" : "crew.welcome_text";
    const name = kind === "created" ? crew.name : me.nickname;
    const title = el("h2", "crew-launch-title");
    parts.fill(t(titleKey), { name }).split(" ").forEach((word, index) => {
      const node = el("span", "crew-launch-word", word);
      node.style.setProperty("--word-index", index);
      title.appendChild(node);
    });
    panel.appendChild(title);
    panel.appendChild(el("p", "crew-launch-text", parts.fill(t(textKey), { crew: crew.name })));
    if (kind === "joined") panel.appendChild(renderMates(crew));
    let layer = null;
    const cta = window.buttonModule.renderButton({ label: t("crew.launch_cta"), onClick: () => layer.close() });
    cta.classList.add("crew-launch-cta");
    panel.appendChild(cta);
    layer = window.overlayModule.openOverlay({ placement: "center", content: panel, onDismiss: () => layer.close() });
    return layer;
  }

  window.crewLaunch = { show };
})();

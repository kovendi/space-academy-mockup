// Pending view: the player applied and waits for the leader. Shows the three-step
// progress, the crew they would join and the withdraw action. Attaches window.crewPending.
(function () {
  const t = window.i18n.t;
  const parts = window.crewParts;
  const el = parts.el;

  function renderTracker() {
    const steps = [
      ["done", "check", "crew.step_sent"],
      ["current", "clock", "crew.step_decide"],
      ["next", "rocket", "crew.step_in"],
    ];
    const list = el("ol", "crew-tracker");
    steps.forEach(([state, icon, key]) => {
      const step = el("li", `crew-track-step crew-track-step--${state}`);
      const dot = el("span", "crew-track-dot");
      dot.appendChild(window.iconModule.renderIcon(icon));
      step.appendChild(dot);
      step.appendChild(el("span", "", t(key)));
      list.appendChild(step);
    });
    return list;
  }

  function renderPending({ crew, actions }) {
    const feed = el("div", "crew-feed");
    const status = el("section", "crew-hero theme-dark");
    status.appendChild(el("h2", "crew-hero-title", t("crew.pending_title")));
    status.appendChild(el("p", "crew-hero-text", t("crew.pending_text")));
    status.appendChild(renderTracker());
    const buttons = el("div", "crew-pending-actions");
    buttons.appendChild(window.buttonModule.renderButton({ label: t("crew.withdraw"), variant: "outline", onClick: actions.withdraw }));
    buttons.appendChild(
      window.textButtonModule.renderTextButton({ label: t("crew.demo_accept"), icon: "sparkles", onClick: actions.demoAccept }),
    );
    status.appendChild(buttons);
    feed.appendChild(status);
    feed.appendChild(parts.sectionHead(t("crew.mates_title")));
    feed.appendChild(window.crewDetail.renderBody(crew, null));
    return feed;
  }

  window.crewPending = { renderPending };
})();

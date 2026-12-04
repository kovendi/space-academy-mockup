// Invite card: link, QR code (mock pattern), copy / share / new link.
// Attaches window.crewInvite.
(function () {
  const t = window.i18n.t;
  const parts = window.crewParts;
  const el = parts.el;
  const SVG_NS = "http://www.w3.org/2000/svg";
  const GRID = 21;

  function hash(text) {
    let value = 7;
    for (let i = 0; i < text.length; i++) value = (value * 31 + text.charCodeAt(i)) >>> 0;
    return value;
  }

  function inFinder(x, y) {
    const corner = (cx, cy) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
    return corner(0, 0) || corner(GRID - 7, 0) || corner(0, GRID - 7);
  }

  function finderOn(x, y) {
    const localX = x >= GRID - 7 ? x - (GRID - 7) : x;
    const localY = y >= GRID - 7 ? y - (GRID - 7) : y;
    const ring = localX === 0 || localX === 6 || localY === 0 || localY === 6;
    const core = localX >= 2 && localX <= 4 && localY >= 2 && localY <= 4;
    return ring || core;
  }

  // Deterministic QR-like grid drawn from the link, so a new link gives a new picture.
  function renderQr(link) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", `-1 -1 ${GRID + 2} ${GRID + 2}`);
    svg.setAttribute("class", "crew-qr");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", t("crew.qr_label"));
    let seed = hash(link);
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        seed = (seed * 1103515245 + 12345) >>> 0;
        const on = inFinder(x, y) ? finderOn(x, y) : (seed >>> 16) % 2 === 0;
        if (!on) continue;
        const cell = document.createElementNS(SVG_NS, "rect");
        cell.setAttribute("x", x);
        cell.setAttribute("y", y);
        cell.setAttribute("width", 1);
        cell.setAttribute("height", 1);
        svg.appendChild(cell);
      }
    }
    return svg;
  }

  function copyLink(link) {
    const done = () => window.toastModule.showToast({ message: t("crew.copied"), icon: "check" });
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, done);
    else done();
  }

  function shareLink(link) {
    if (navigator.share) navigator.share({ url: link }).catch(() => {});
    else window.toastModule.showToast({ message: t("crew.shared"), icon: "share" });
  }

  function renderInvite({ isLeader, onNewLink }) {
    const section = el("section", "crew-section crew-invite");
    section.id = "crew-invite";
    section.appendChild(parts.sectionHead(t("crew.invite_title")));
    section.appendChild(el("p", "crew-hint", t("crew.invite_text")));
    const link = window.storage.getInviteLink();

    const body = el("div", "crew-invite-body");
    const left = el("div", "crew-invite-main");
    const linkLabel = el("span", "crew-hint", t("crew.invite_link_label"));
    left.appendChild(linkLabel);
    left.appendChild(el("code", "crew-invite-link", link));
    const buttons = el("div", "crew-invite-actions");
    buttons.append(
      window.buttonModule.renderButton({ label: t("crew.copy"), iconNode: window.iconModule.renderIcon("copy"), onClick: () => copyLink(link) }),
      window.buttonModule.renderButton({ label: t("crew.share"), variant: "outline", iconNode: window.iconModule.renderIcon("share"), onClick: () => shareLink(link) }),
    );
    left.appendChild(buttons);
    if (isLeader) {
      left.appendChild(
        window.textButtonModule.renderTextButton({
          label: t("crew.new_link"),
          icon: "refresh",
          onClick: () => {
            window.storage.newInviteCode();
            window.toastModule.showToast({ message: t("crew.new_link_toast"), icon: "refresh" });
            onNewLink();
          },
        }),
      );
    }
    body.appendChild(left);
    body.appendChild(renderQr(link));
    section.appendChild(body);
    return section;
  }

  window.crewInvite = { renderInvite };
})();

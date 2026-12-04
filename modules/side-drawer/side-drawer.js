// Classic script (not a module) — pages are opened via file://, which blocks
// ES module imports, so this attaches its API to `window` instead.
//
// A panel sliding in from the right edge over the shared dimmed overlay
// (modules/overlay): the global menu and the notifications list. It is as wide
// as it needs to be (`--side-drawer-width`, the full screen on a phone), stays
// inside the device frame and removes itself on close. Closes on a backdrop
// tap, the close button or Esc, sliding back out.
//
// Requires modules/icon, modules/i18n (bottom_sheet.close), modules/motion and
// modules/overlay (js + css) to be loaded first, plus side-drawer.css.
//
// Usage:
//   const drawer = window.sideDrawerModule.showSideDrawer({
//     title: 'Menu',
//     content: someNode,       // Node, scrolls when tall
//     headerRight: someNode,   // optional, left of the close button
//     onClose: () => {...},    // optional
//   });
//   drawer.close();

window.sideDrawerModule = (function () {
  let current = null;

  function showSideDrawer({ title, content, headerRight, onClose } = {}) {
    if (current) current.close();

    const panel = document.createElement("div");
    panel.className = "side-drawer";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    if (title) panel.setAttribute("aria-label", title);

    const header = document.createElement("div");
    header.className = "side-drawer-header";
    const titleEl = document.createElement("h2");
    titleEl.className = "side-drawer-title";
    titleEl.textContent = title || "";
    const actions = document.createElement("div");
    actions.className = "side-drawer-actions";
    if (headerRight) actions.appendChild(headerRight);
    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "top-appbar-icon-button";
    closeButton.setAttribute("aria-label", window.i18n.t("bottom_sheet.close"));
    closeButton.appendChild(window.iconModule.renderIcon("close"));
    actions.appendChild(closeButton);
    header.append(titleEl, actions);

    const body = document.createElement("div");
    body.className = "side-drawer-body";
    if (content) body.appendChild(content);
    panel.append(header, body);

    function close(afterClose) {
      if (current === handle) current = null;
      layer.close(() => {
        if (onClose) onClose();
        if (typeof afterClose === "function") afterClose();
      });
    }

    const layer = window.overlayModule.openOverlay({ placement: "end", content: panel, onDismiss: close });
    closeButton.addEventListener("click", () => close());
    closeButton.focus();
    const handle = { close, body };
    current = handle;
    return handle;
  }

  return { showSideDrawer };
})();

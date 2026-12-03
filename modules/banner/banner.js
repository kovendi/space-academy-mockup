// Classic script (not a module) — pages are opened via file://, which blocks
// ES module imports, so this attaches its API to `window` instead.
//
// An inline notice strip: an icon plus a short text, optionally with a text
// action. Used for disclaimers, info notes, offline/error hints.
//
// Requires modules/icon/icon.js and modules/i18n/i18n.js to be loaded first.
//
// Usage in a page:
//   <script src="../../modules/banner/banner.js"></script>
//   <script>
//     container.appendChild(window.bannerModule.renderBanner({
//       text: 'You are offline.',
//       variant: 'info', // 'info' (default) | 'warning'
//       icon: 'info', // optional, default 'info'
//       actionLabel: 'Details', // optional
//       onAction: () => {...},
//     }));
//   </script>

window.bannerModule = (function () {
  function renderBanner({ text, variant = "info", icon = "info", actionLabel, onAction } = {}) {
    const banner = document.createElement("div");
    banner.className = `banner banner--${variant}`;
    banner.setAttribute("role", variant === "warning" ? "alert" : "note");

    const iconEl = window.iconModule.renderIcon(icon);
    iconEl.classList.add("banner-icon");
    banner.appendChild(iconEl);

    const textEl = document.createElement("p");
    textEl.className = "banner-text";
    textEl.textContent = text;
    banner.appendChild(textEl);

    if (actionLabel) {
      const action = document.createElement("button");
      action.type = "button";
      action.className = "banner-action";
      action.textContent = actionLabel;
      if (onAction) action.addEventListener("click", onAction);
      banner.appendChild(action);
    }
    return banner;
  }

  return { renderBanner };
})();

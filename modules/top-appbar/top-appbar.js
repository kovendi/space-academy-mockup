// Classic script (not a module) — pages are opened via file://, which blocks
// ES module imports, so this attaches its API to `window` instead.
//
// Sticky top app bar with three slots (left / center / right). The caller
// builds whatever elements a given page needs (avatar, title, action icons,
// ...) and hands them in — the bar itself has no opinion on that content.
//
// The one exception: a fixed hamburger menu button is always appended as the
// last element of the right slot (opens the global menu side drawer,
// modules/app-drawers) so every page carries the same entry point to it, rightmost
// in the bar. Pass `hideMenuButton: true` to omit it — only the menu page
// itself does this, since opening the menu from the menu makes no sense.
//
// A notifications bell (with an unread dot) sits left of the menu button on
// every page too. Pass `hideBell: true` to omit it — the
// notifications page itself and the pre-login pages (register, forgot password).
// It reads the unread state from window.storage, loaded before this module runs.
//
// iOS-style large title: `renderTopAppbar` returns a DocumentFragment holding
// the sticky <header class="top-appbar"> and (when `title` and `largeTitle`,
// default true) an <h1 class="top-appbar-large-title"> right after it. The bar
// is transparent at rest; one capture-phase scroll listener sets state classes:
//   is-scrolled  content scrolls under the bar -> opaque background + hairline
//   is-titled    large title is gone -> small title (center slot) fades in and
//                the profile chip collapses to the avatar only
// `largeTitle: false` -> bar gets both classes at once (always-visible small
// title, no listener).
//
// On a sub-page, `onBack` adds a circled back arrow at the far left; top-level
// pages (main nav destinations) have no back arrow.
//
// With `chip: true` the profile chip (avatar + nickname + season points, opens the
// profile page) is added to the left slot after the back button (compact, avatar
// only, when `onBack` is set).
//
// Requires modules/icon/icon.js and modules/i18n/i18n.js to be loaded first
// (the menu button renders an icon and a translated aria-label). `chip` also
// needs modules/profile-chip/profile-chip.js and modules/storage/storage.js.
//
// Usage in a page:
//   <script src="../../modules/top-appbar/top-appbar.js"></script>
//   <script>
//     container.appendChild(window.topAppbarModule.renderTopAppbar({
//       title: 'Market', // large title + small title in the bar; add onBack: () => window.pageTransition.back() on sub-pages
//       left: someElement,
//       right: someOtherElement,
//       largeTitle: true, // false: only the small title, always visible
//     }));
//   </script>

window.topAppbarModule = (function () {
  function renderMenuButton() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "top-appbar-menu-button";
    button.setAttribute("aria-label", window.i18n.t("topbar.menu"));
    button.appendChild(window.iconModule.renderIcon("menu"));
    button.addEventListener("click", () => {
      window.appDrawers.showMenu();
    });
    return button;
  }

  function renderBell() {
    const link = document.createElement("button");
    link.type = "button";
    link.className = "top-appbar-icon-button top-appbar-bell";
    link.addEventListener("click", () => window.appDrawers.showNotifications());
    link.setAttribute("aria-label", window.i18n.t("notifications.bell_label"));
    link.appendChild(window.iconModule.renderIcon("bell"));
    const user = window.storage && window.storage.getCurrentUser();
    if (user && window.storage.getNotifications(user.id).some((n) => !n.read)) {
      const dot = document.createElement("span");
      dot.className = "top-appbar-bell-dot";
      dot.setAttribute("role", "img");
      dot.setAttribute("aria-label", window.i18n.t("notifications.unread"));
      link.appendChild(dot);
    }
    return link;
  }

  // Circled back arrow: the circle makes it obvious this is a button.
  const WIDE_MIN_WIDTH = 720; // same breakpoint as the pages' wide layout (@container page)

  function renderBackButton(onBack) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "top-appbar-back-button";
    button.setAttribute("aria-label", window.i18n.t("topbar.back"));
    button.appendChild(window.iconModule.renderIcon("back"));
    button.addEventListener("click", onBack);
    return button;
  }

  function renderTitle(text) {
    const title = document.createElement("span");
    title.className = "top-appbar-title";
    title.setAttribute("aria-hidden", "true");
    title.textContent = text;
    return title;
  }

  function renderLargeTitle(text) {
    const large = document.createElement("h1");
    large.className = "top-appbar-large-title";
    large.textContent = text;
    return large;
  }

  function watchScroll(bar, large) {
    let queued = false;
    function update() {
      queued = false;
      if (!bar.isConnected || !large.isConnected) { document.removeEventListener("scroll", onScroll, true); return; }
      const barBottom = bar.getBoundingClientRect().bottom;
      const rect = large.getBoundingClientRect();
      bar.classList.toggle("is-scrolled", rect.top < barBottom - 1);
      bar.classList.toggle("is-titled", rect.bottom <= barBottom + 8);
    }
    function onScroll() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    requestAnimationFrame(update);
  }

  // Tablet and wider: there is room, so the avatar keeps its name and points while scrolling.
  function watchWidth(bar) {
    if (!window.ResizeObserver) return;
    new ResizeObserver(() => {
      if (!bar.isConnected) return;
      bar.classList.toggle("is-wide", bar.clientWidth >= WIDE_MIN_WIDTH);
    }).observe(bar);
  }

  function renderTopAppbar({ title, onBack, left, center, right, hideMenuButton, hideBell, chip, largeTitle = true } = {}) {
    const bar = document.createElement("header");
    bar.className = "top-appbar";

    const leftSlot = document.createElement("div");
    leftSlot.className = "top-appbar-slot top-appbar-slot--left";
    if (onBack) leftSlot.appendChild(renderBackButton(onBack));
    if (left) leftSlot.appendChild(left);
    const chipNode = chip && window.profileChipModule
      ? window.profileChipModule.renderProfileChip({ compact: !!onBack })
      : null;
    if (chipNode) leftSlot.appendChild(chipNode);

    const centerSlot = document.createElement("div");
    centerSlot.className = "top-appbar-slot top-appbar-slot--center";
    if (center) centerSlot.appendChild(center);
    if (title) {
      centerSlot.classList.add("top-appbar-slot--title");
      centerSlot.appendChild(renderTitle(title));
    }

    const rightSlot = document.createElement("div");
    rightSlot.className = "top-appbar-slot top-appbar-slot--right";
    if (right) rightSlot.appendChild(right);
    if (!hideBell) rightSlot.appendChild(renderBell());
    if (!hideMenuButton) rightSlot.appendChild(renderMenuButton());

    bar.appendChild(leftSlot);
    bar.appendChild(centerSlot);
    bar.appendChild(rightSlot);

    watchWidth(bar);

    const fragment = document.createDocumentFragment();
    fragment.appendChild(bar);
    if (title && largeTitle) {
      const large = renderLargeTitle(title);
      fragment.appendChild(large);
      watchScroll(bar, large);
    } else {
      bar.classList.add("is-scrolled", "is-titled");
    }
    return fragment;
  }

  return { renderTopAppbar };
})();

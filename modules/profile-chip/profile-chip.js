// Classic script (not a module) — pages are opened via file://, which blocks
// ES module imports, so this attaches its API to `window` instead.
//
// Profile chip for the top app bar: the player's avatar, nickname and season
// points; tapping it opens the profile page. Used through top-appbar's `chip`
// option. `compact: true` shows the avatar only (when the bar has a back arrow) — the text is still
// rendered and revealed by CSS when the app bar is wide (tablet and up, `.top-appbar.is-wide`).
//
// Requires modules/i18n/i18n.js, modules/storage/storage.js (with the content and
// profile seeds) and modules/page-transition/page-transition.js to be loaded first.
//
// Usage:
//   const chip = window.profileChipModule.renderProfileChip({ compact: false });
//   if (chip) container.appendChild(chip); // null when there is no current user

window.profileChipModule = (function () {
  const PROFILE_URL = "../profile/profile.html";

  function getPlayer() {
    if (!window.storage) return null;
    const user = window.storage.getCurrentUser();
    if (!user) return null;
    const profile = window.storage.getProfile();
    return profile && profile.player ? profile.player : null;
  }

  function renderSpan(className, text) {
    const span = document.createElement("span");
    span.className = className;
    span.textContent = text;
    return span;
  }

  function renderProfileChip({ compact = false } = {}) {
    const player = getPlayer();
    if (!player) return null;

    const link = document.createElement("a");
    link.className = "profile-chip" + (compact ? " profile-chip--compact" : "");
    link.href = PROFILE_URL;
    link.setAttribute("aria-label", window.i18n.t("topbar.profile"));
    if (window.location.pathname.endsWith("profile.html")) link.setAttribute("aria-current", "page");

    const avatar = renderSpan(`profile-chip-avatar profile-chip-avatar--${player.avatar.background}`, player.avatar.character);
    avatar.setAttribute("aria-hidden", "true");
    link.appendChild(avatar);

    {
      const text = document.createElement("span");
      text.className = "profile-chip-text";
      text.appendChild(renderSpan("profile-chip-name", player.nickname));
      text.appendChild(renderSpan("profile-chip-rank", window.i18n.t("topbar.points").replace("{n}", player.seasonPoints.toLocaleString(document.documentElement.lang))));
      link.appendChild(text);
    }

    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      window.pageTransition.go(PROFILE_URL);
    });

    return link;
  }

  return { renderProfileChip };
})();

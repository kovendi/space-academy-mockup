window.i18n.initI18n();
const t = window.i18n.t;

document.getElementById("menu-top-appbar").appendChild(
  // The hamburger button that opens this page would otherwise appear here too — hide it.
  window.topAppbarModule.renderTopAppbar({
    title: t("menu.title"),
    chip: true,
    // Reachable from the hamburger button on every page, so back goes the way the user came.
    onBack: () => window.pageTransition.back(),
    hideMenuButton: true,
  }),
);
document.getElementById("menu-nav").appendChild(window.bottomNavModule.renderMainNav(""));

function confirmLogout() {
  window.confirmDialogModule.showConfirmDialog({
    title: t("menu.logout_confirm_title"),
    message: t("menu.logout_confirm_message"),
    confirmLabel: t("menu.logout_confirm_button"),
    variant: "danger",
    onConfirm: () => {
      window.storage.logout();
      window.location.href = "../login/login.html";
    },
  });
}

function renderMenu() {
  const go = (url) => () => window.pageTransition.go(url);
  return window.menuListModule.renderMenuList([
    {
      title: t("menu.group_main"),
      items: [
        { icon: "mail", title: t("menu.notifications_title"), description: t("menu.notifications_description"), onSelect: go("../notifications/notifications.html") },
      ],
    },
    {
      title: t("menu.group_account"),
      items: [
        { icon: "sliders", title: t("menu.settings_title"), description: t("menu.settings_description"), onSelect: go("../settings/settings.html") },
        { icon: "logout", title: t("menu.logout_title"), description: t("menu.logout_description"), tone: "danger", onSelect: confirmLogout },
      ],
    },
  ]);
}

document.getElementById("menu-content").appendChild(renderMenu());

if (!window.iphoneFrame.isRealMobileDevice()) {
  document.body.appendChild(window.iphoneFrame.renderIphoneFrame(document.getElementById("screen-content")));
  document.body.classList.add("has-iphone-frame");
}

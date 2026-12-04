// Classic script (not a module) — pages are opened via file://, which blocks
// ES module imports, so this attaches its API to `window` instead.
//
// The two global side drawers reached from the top app bar: the hamburger
// menu (notifications, settings, logout) and the notifications list (bell).
// They open over the current screen, so there is no menu/notifications page.
//
// Requires: i18n, icon, motion, overlay, side-drawer, menu-list, state-view,
// toast, confirm-dialog, page-transition, storage (+ content/profile seeds),
// mock-network (js + css of each) and app-drawers.css.
//
// Usage:
//   window.appDrawers.showMenu();
//   window.appDrawers.showNotifications();

window.appDrawers = (function () {
  const t = (key) => window.i18n.t(key);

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

  function showMenu() {
    const wrap = document.createElement("div");
    wrap.className = "app-drawer-content";
    const drawer = window.sideDrawerModule.showSideDrawer({ title: t("menu.title"), content: wrap });
    wrap.appendChild(
      window.menuListModule.renderMenuList([
        {
          title: t("menu.group_main"),
          items: [
            { icon: "trophy", title: t("menu.leaderboard_title"), description: t("menu.leaderboard_description"), onSelect: () => window.pageTransition.go("../leaderboard/leaderboard.html") },
            { icon: "mail", title: t("menu.notifications_title"), description: t("menu.notifications_description"), onSelect: () => drawer.close(showNotifications) },
          ],
        },
        {
          title: t("menu.group_account"),
          items: [
            { icon: "sliders", title: t("menu.settings_title"), description: t("menu.settings_description"), onSelect: () => window.pageTransition.go("../settings/settings.html") },
            { icon: "logout", title: t("menu.logout_title"), description: t("menu.logout_description"), tone: "danger", onSelect: confirmLogout },
          ],
        },
      ]),
    );
    return drawer;
  }

  function formatTime(iso) {
    const date = new Date(iso);
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}. ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function span(className, text) {
    const el = document.createElement("span");
    el.className = className;
    el.textContent = text;
    return el;
  }

  function syncBellDot(user) {
    if (window.storage.getNotifications(user.id).some((n) => !n.read)) return;
    document.querySelectorAll(".top-appbar-bell-dot").forEach((dot) => dot.remove());
  }

  function renderItem(user, notification) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "notif-item" + (notification.read ? "" : " notif-item--unread");
    // Tapping marks it read; point it at the related screen once the product has one.
    item.addEventListener("click", () => {
      window.storage.markNotificationRead(user.id, notification.id);
      item.classList.remove("notif-item--unread");
      const dot = item.querySelector(".notif-dot");
      if (dot) dot.remove();
      syncBellDot(user);
    });

    const icon = window.iconModule.renderIcon("bell");
    icon.classList.add("notif-icon");
    const body = document.createElement("span");
    body.className = "notif-body";
    body.append(span("notif-title", notification.title), span("notif-text", notification.text), span("notif-time", formatTime(notification.at)));
    item.append(icon, body);
    if (!notification.read) {
      const dot = span("notif-dot", "");
      dot.setAttribute("role", "img");
      dot.setAttribute("aria-label", t("notifications.unread"));
      item.appendChild(dot);
    }
    return item;
  }

  function showNotifications() {
    const user = window.storage.getCurrentUser();
    if (!user) return null;
    const wrap = document.createElement("div");
    wrap.className = "app-drawer-content";

    function paint() {
      const items = window.storage.getNotifications(user.id);
      if (items.length === 0 || window.mockNetwork.isEmptyMock()) {
        wrap.replaceChildren(
          window.stateViewModule.renderStateView({ icon: "bell", title: t("notifications.empty_title"), message: t("notifications.empty_message") }),
        );
        return;
      }
      const list = document.createElement("div");
      items.slice().sort((a, b) => (a.at < b.at ? 1 : -1)).forEach((n) => list.appendChild(renderItem(user, n)));
      wrap.replaceChildren(list);
      window.motion.stagger(list);
    }

    const markAll = document.createElement("button");
    markAll.type = "button";
    markAll.className = "top-appbar-icon-button";
    markAll.setAttribute("aria-label", t("notifications.mark_all"));
    markAll.appendChild(window.iconModule.renderIcon("check"));
    markAll.addEventListener("click", () => {
      window.storage.markAllNotificationsRead(user.id);
      window.toastModule.showToast({ message: t("notifications.all_read"), icon: "check" });
      syncBellDot(user);
      paint();
    });

    paint();
    return window.sideDrawerModule.showSideDrawer({ title: t("notifications.title"), content: wrap, headerRight: markAll });
  }

  return { showMenu, showNotifications };
})();

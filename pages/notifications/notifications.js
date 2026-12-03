window.i18n.initI18n();
const t = window.i18n.t;

const contentEl = document.getElementById("notifications-content");
const user = window.storage.getCurrentUser();

function formatTime(iso) {
  const date = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}. ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function renderItem(notification) {
  const item = document.createElement("button");
  item.type = "button";
  item.className = "notif-item" + (notification.read ? "" : " notif-item--unread");
  // Tapping marks it read; point it at the related screen once the product has one.
  item.addEventListener("click", () => {
    window.storage.markNotificationRead(user.id, notification.id);
    item.classList.remove("notif-item--unread");
    const dot = item.querySelector(".notif-dot");
    if (dot) dot.remove();
  });

  const icon = window.iconModule.renderIcon("bell");
  icon.classList.add("notif-icon");

  const body = document.createElement("span");
  body.className = "notif-body";
  const title = document.createElement("span");
  title.className = "notif-title";
  title.textContent = notification.title;
  const text = document.createElement("span");
  text.className = "notif-text";
  text.textContent = notification.text;
  const time = document.createElement("span");
  time.className = "notif-time";
  time.textContent = formatTime(notification.at);
  body.append(title, text, time);

  item.append(icon, body);
  if (!notification.read) {
    const dot = document.createElement("span");
    dot.className = "notif-dot";
    dot.setAttribute("role", "img");
    dot.setAttribute("aria-label", t("notifications.unread"));
    item.appendChild(dot);
  }
  return item;
}

function render() {
  const items = window.storage.getNotifications(user.id);
  if (items.length === 0 || window.mockNetwork.isEmptyMock()) {
    contentEl.replaceChildren(
      window.stateViewModule.renderStateView({
        icon: "bell",
        title: t("notifications.empty_title"),
        message: t("notifications.empty_message"),
      }),
    );
    return;
  }
  const list = document.createElement("div");
  items
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .forEach((notification) => list.appendChild(renderItem(notification)));
  contentEl.replaceChildren(list);
  window.motion.stagger(list);
}

function renderMarkAll() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "top-appbar-icon-button";
  button.setAttribute("aria-label", t("notifications.mark_all"));
  button.appendChild(window.iconModule.renderIcon("check"));
  button.addEventListener("click", () => {
    window.storage.markAllNotificationsRead(user.id);
    window.toastModule.showToast({ message: t("notifications.all_read"), icon: "check" });
    render();
  });
  return button;
}

if (!user) {
  window.location.href = "../login/login.html";
} else {
  // Chip + bottom nav like every app page; the bell is hidden on its own page.
  document.getElementById("notifications-top-appbar").appendChild(
    window.topAppbarModule.renderTopAppbar({ title: t("notifications.title"), chip: true, right: renderMarkAll(), hideBell: true }),
  );
  document.getElementById("notifications-nav").appendChild(window.bottomNavModule.renderMainNav(""));
  render();
}

if (!window.iphoneFrame.isRealMobileDevice()) {
  document.body.appendChild(window.iphoneFrame.renderIphoneFrame(document.getElementById("screen-content")));
  document.body.classList.add("has-iphone-frame");
}

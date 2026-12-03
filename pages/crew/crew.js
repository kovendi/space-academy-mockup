window.i18n.initI18n();
const t = window.i18n.t;

if (!window.storage.getCurrentUser()) {
  window.location.href = "../login/login.html";
} else {
  document.getElementById("crew-top-appbar").appendChild(
    window.topAppbarModule.renderTopAppbar({ title: t("crew.title"), chip: true }),
  );
  document.getElementById("crew-nav").appendChild(window.bottomNavModule.renderMainNav("crew"));
  const content = document.getElementById("crew-content");
  const view = window.stateViewModule.renderStateView({
    variant: "empty",
    icon: "users",
    title: t("crew.empty_title"),
    message: t("crew.empty_message"),
  });
  content.appendChild(view);
  window.motion.fadeIn(view);
}

if (!window.iphoneFrame.isRealMobileDevice()) {
  document.body.appendChild(window.iphoneFrame.renderIphoneFrame(document.getElementById("screen-content")));
  document.body.classList.add("has-iphone-frame");
}

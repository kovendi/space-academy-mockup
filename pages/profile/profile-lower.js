// Profile sections: crew row and account list.
(function () {
  window.profileSections = window.profileSections || {};

  function comingSoon() {
    window.toastModule.showToast({ message: window.i18n.t("profile.coming_soon"), icon: "info" });
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderCrew(data) {
    const t = window.i18n.t;
    const crew = data.crew;
    const section = el("section", "profile-crew-section");

    const head = el("div", "profile-section-head");
    head.appendChild(el("h3", "profile-section-title", t("profile.crew_title")));
    section.appendChild(head);

    const row = el("button", "profile-crew");
    row.type = "button";
    const text = el("div", "profile-crew-text");

    if (crew) {
      const stack = el("div", "profile-avatar-stack");
      crew.avatars.forEach(function (a) {
        stack.appendChild(window.profileSections.renderAvatar(a, "sm"));
      });
      row.appendChild(stack);
      text.appendChild(el("div", "profile-crew-name", crew.name));
      const meta =
        t("profile.crew_members").replace("{n}", crew.members).replace("{limit}", crew.limit) +
        " · " +
        t("profile.crew_rank").replace("{rank}", crew.rank);
      text.appendChild(el("div", "profile-crew-meta", meta));
    } else {
      const icon = el("span", "profile-crew-icon");
      icon.appendChild(window.iconModule.renderIcon("users"));
      row.appendChild(icon);
      text.appendChild(el("div", "profile-crew-name", t("profile.crew_none_title")));
      text.appendChild(el("div", "profile-crew-meta", t("profile.crew_none_description")));
    }

    row.appendChild(text);
    row.appendChild(window.iconModule.renderIcon("chevron-right"));
    row.addEventListener("click", function () {
      window.pageTransition.go("../crew/crew.html");
    });
    section.appendChild(row);
    return section;
  }

  function renderAccount(data) {
    const t = window.i18n.t;
    const items = [
      { icon: "edit", title: t("profile.account_nickname"), description: t("profile.account_nickname_description"), onSelect: comingSoon },
      {
        icon: "profile",
        title: t("profile.account_category"),
        description: t("profile.account_category_description").replace("{category}", data.player.category),
        onSelect: comingSoon,
      },
      { icon: "sparkles", title: t("profile.account_avatar"), description: t("profile.account_avatar_description"), onSelect: comingSoon },
      {
        icon: "mail",
        title: t("profile.account_invites"),
        description: t("profile.account_invites_description").replace("{n}", data.invites.count),
        onSelect: comingSoon,
      },
      { icon: "download", title: t("profile.account_download"), description: t("profile.account_download_description"), onSelect: comingSoon },
      {
        icon: "sliders",
        title: t("nav.settings"),
        onSelect: function () {
          window.pageTransition.go("../settings/settings.html");
        },
      },
    ];
    return window.menuListModule.renderMenuList([{ title: t("profile.account_title"), items: items }]);
  }

  window.profileSections.renderCrew = renderCrew;
  window.profileSections.renderAccount = renderAccount;
})();

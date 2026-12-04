window.i18n.initI18n();
const t = window.i18n.t;
const content = document.getElementById("settings-content");

function renderSection(titleKey, ...children) {
  const section = document.createElement("div");
  const title = document.createElement("h2");
  title.className = "menu-list-group-title";
  title.textContent = t(titleKey);
  section.append(title, ...children);
  return section;
}

// The language choice is remembered by modules/i18n; the page reloads to re-render in it.
function renderLanguage() {
  const chips = window.chipsModule.renderChips({
    variant: "segmented",
    ariaLabel: t("settings.language_label"),
    activeId: window.i18n.getLanguage(),
    items: Object.keys(window.LOCALES).map((code) => ({ id: code, label: t(`settings.language_${code}`), icon: "chat" })),
    onChange: (code) => {
      window.i18n.setLanguage(code);
      window.location.reload();
    },
  });
  return renderSection("settings.group_language", chips);
}

// Light / dark / follow-the-device, stored by modules/theme.
function renderTheme() {
  const chips = window.chipsModule.renderChips({
    variant: "segmented",
    ariaLabel: t("theme.label"),
    activeId: window.theme.getTheme(),
    items: window.theme.THEMES.map((id) => ({ id, label: t(`theme.${id}`), icon: { system: "sliders", dark: "star", light: "sparkles" }[id] })),
    onChange: (id) => window.theme.setTheme(id),
  });
  return renderSection("settings.group_theme", chips);
}

// Demo scenarios for the client: each choice is saved in localStorage (modules/mock-settings)
// and read by mock-network on the next page load. A URL parameter still overrides it.
function renderScenarioPicker(name, labelKey, optionKeys) {
  const wrap = document.createElement("div");
  wrap.className = "settings-scenario";
  const label = document.createElement("p");
  label.className = "app-input-label";
  label.textContent = t(labelKey);
  const chips = window.chipsModule.renderChips({
    variant: "segmented",
    ariaLabel: t(labelKey),
    activeId: window.mockSettings.get(name),
    items: window.mockSettings.OPTIONS[name].map((id) => ({ id, label: t(optionKeys + id), icon: { normal: "check", slow: "clock", error: "exclamationmark-circle", empty: "info" }[id] })),
    onChange: (value) => {
      window.mockSettings.set(name, value);
      window.toastModule.showToast({ message: t("settings.mock_saved"), icon: "check" });
    },
  });
  wrap.append(label, chips);
  return wrap;
}

function renderMockup() {
  const hint = document.createElement("p");
  hint.className = "settings-hint";
  hint.textContent = t("settings.mockup_hint");

  const reset = window.menuListModule.renderMenuList([
    {
      items: [
        {
          icon: "refresh",
          title: t("settings.mock_reset_title"),
          description: t("settings.mock_reset_description"),
          onSelect: () =>
            window.confirmDialogModule.showConfirmDialog({
              title: t("settings.mock_reset_title"),
              message: t("settings.mock_reset_confirm"),
              confirmLabel: t("settings.mock_reset_button"),
              onConfirm: () => {
                window.mockSettings.reset();
                window.location.reload();
              },
            }),
        },
      ],
    },
  ]);
  return renderSection(
    "settings.group_mockup",
    hint,
    renderScenarioPicker("network", "settings.mock_network_label", "settings.mock_network_"),
    reset,
  );
}

document.getElementById("settings-top-appbar").appendChild(
  window.topAppbarModule.renderTopAppbar({
    title: t("settings.title"),
    chip: true,
    onBack: () => window.pageTransition.back(),
  }),
);
document.getElementById("settings-nav").appendChild(window.bottomNavModule.renderMainNav(""));

const version = document.createElement("p");
version.className = "settings-version";
version.textContent = t("settings.version").replace("{version}", window.APP_VERSION || "");

content.append(renderLanguage(), renderTheme(), renderMockup(), version);

if (!window.iphoneFrame.isRealMobileDevice()) {
  document.body.appendChild(window.iphoneFrame.renderIphoneFrame(document.getElementById("screen-content")));
  document.body.classList.add("has-iphone-frame");
}

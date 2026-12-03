// Profile section: "My strengths" bars (you vs category average vs top 10%).
(function () {
  window.profileSections = window.profileSections || {};

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderStatus(strength) {
    const t = window.i18n.t;
    const logic = window.profileLogic;
    const state = logic.strengthState(strength.me, strength.avg, strength.top);
    const status = el("span", "profile-strength-status profile-strength-status--" + state);
    const delta = logic.signed(strength.me - strength.avg);
    let iconName = null;
    let label = t("profile.strength_level");
    if (state === "top") {
      iconName = "star-filled";
      label = t("profile.strength_top");
    } else if (state === "above") {
      iconName = "arrow-up";
      label = t("profile.strength_above") + " " + delta;
    } else if (state === "below") {
      iconName = "arrow-down";
      label = t("profile.strength_below") + " " + delta;
    }
    if (iconName) status.appendChild(window.iconModule.renderIcon(iconName));
    status.appendChild(document.createTextNode(label));
    return status;
  }

  function renderRow(strength) {
    const t = window.i18n.t;
    const row = el("div", "profile-strength");
    row.setAttribute("role", "img");
    row.setAttribute(
      "aria-label",
      strength.name + ": " + strength.me + " · " + t("profile.strengths_avg") + " " + strength.avg +
        " · " + t("profile.strengths_top") + " " + strength.top
    );

    const head = el("div", "profile-strength-head");
    head.appendChild(el("span", "profile-strength-name", strength.name));
    head.appendChild(renderStatus(strength));
    row.appendChild(head);

    const track = el("div", "profile-strength-track");
    const fill = el("div", "profile-strength-fill");
    fill.style.width = strength.me + "%";
    track.appendChild(fill);
    ["avg", "top"].forEach(function (kind) {
      const marker = el("span", "profile-strength-marker profile-strength-marker--" + kind);
      marker.style.left = strength[kind] + "%";
      track.appendChild(marker);
    });
    row.appendChild(track);
    return row;
  }

  function renderLegend() {
    const t = window.i18n.t;
    const legend = el("div", "profile-legend");
    [
      ["you", "profile.strengths_you"],
      ["avg", "profile.strengths_avg"],
      ["top", "profile.strengths_top"],
    ].forEach(function (item) {
      const entry = el("span", "profile-legend-item");
      entry.appendChild(el("span", "profile-legend-swatch profile-legend-swatch--" + item[0]));
      entry.appendChild(document.createTextNode(t(item[1])));
      legend.appendChild(entry);
    });
    return legend;
  }

  function renderStrengths(data) {
    const t = window.i18n.t;
    let content;
    if (!data.strengths || data.strengths.length === 0) {
      content = el("p", "profile-hint", t("profile.strengths_hidden"));
    } else {
      content = el("div", "profile-strengths");
      content.appendChild(
        el("p", "profile-hint", t("profile.strengths_hint").replace("{category}", data.player.category))
      );
      data.strengths.forEach(function (s) {
        content.appendChild(renderRow(s));
      });
      content.appendChild(renderLegend());
    }
    return window.cardModule.renderCard({
      icon: "chart-line",
      title: t("profile.strengths_title"),
      content: content,
    });
  }

  window.profileSections.renderStrengths = renderStrengths;
})();

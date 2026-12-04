window.i18n.initI18n();
const t = window.i18n.t;

document.querySelectorAll("[data-i18n]").forEach((node) => {
  node.textContent = t(node.dataset.i18n);
});

const page = document.getElementById("register-page");
const content = document.getElementById("register-content");
const actions = document.getElementById("register-actions");

const CATEGORIES = ["student", "highschool", "university", "teacher", "adult"];
const BACKGROUNDS = ["nebula", "aurora", "sunset", "void"];
const CHARACTERS = ["🧑‍🚀", "👽", "🤖", "🦊", "🚀", "🐱", "🦉", "🛸", "🐙", "🪐", "☄️", "🌟"];
const CALLSIGN_A = ["Nova", "Orbit", "Comet", "Pulsar", "Quasar", "Zenith", "Cosmo", "Astro", "Lunar", "Vega", "Rigel", "Atlas"];
const CALLSIGN_B = ["Fox", "Owl", "Rider", "Pilot", "Spark", "Drift", "Wolf", "Falcon", "Ranger", "Hawk", "Otter", "Lynx"];

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const randomCallsign = () => `${pick(CALLSIGN_A)}${pick(CALLSIGN_B)}${Math.floor(10 + Math.random() * 90)}`;

const state = {
  email: "",
  password: "",
  category: "adult",
  nickname: "",
  avatar: { background: pick(BACKGROUNDS), character: pick(CHARACTERS) },
  invite: "",
  terms: false,
};

// "Continue with Google" arrives with a half-made user (random gmail); the e-mail/password step is skipped.
let googleUser = null;
function startGoogle() {
  const current = window.storage.getCurrentUser();
  googleUser = current && current.google && !current.player ? current : window.storage.signInWithGoogle();
  window.storage.setCurrentUser(googleUser.id);
}
if (new URLSearchParams(window.location.search).get("google")) startGoogle();

// ---- Small builders --------------------------------------------------------------------

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function head(n) {
  const box = el("div", "register-head");
  box.append(el("p", "register-kicker", t(`register.s${n}_kicker`)), el("h1", "register-title", t(`register.s${n}_title`)), el("p", "register-text", t(`register.s${n}_text`)));
  return box;
}

function group(labelText, control, labelRight) {
  const box = el("div", "register-group");
  const label = el("p", "register-field-label", labelText);
  if (labelRight) label.appendChild(labelRight);
  box.append(label, control);
  return box;
}

function inputOf(field) {
  return field.querySelector("input");
}

function avatarNode(avatar, large) {
  const node = el("span", `register-avatar register-avatar--${avatar.background}${large ? " register-avatar--lg" : ""}`, avatar.character);
  node.setAttribute("aria-hidden", "true");
  return node;
}

// ---- Steps: each returns { node, validate() } ---------------------------------------------

function stepAccount(switchToGoogle) {
  const emailField = window.inputModule.renderInput({ id: "reg-email", label: t("register.email_label"), type: "email", placeholder: t("register.email_placeholder"), name: "email", icon: "mail", required: true });
  const passField = window.inputModule.renderInput({ id: "reg-password", label: t("register.password_label"), type: "password", placeholder: t("register.password_placeholder"), name: "password", icon: "lock", required: true });
  const emailEl = inputOf(emailField);
  const passEl = inputOf(passField);
  emailEl.value = state.email;
  passEl.value = state.password;

  const meter = el("div", "register-strength");
  meter.hidden = true;
  const bars = el("div", "register-strength-bars");
  const barEls = Array.from({ length: 4 }, () => bars.appendChild(el("span", "register-strength-bar")));
  const meterLabel = el("span", "register-strength-label");
  meter.append(bars, meterLabel);

  function level(pw) {
    const points = [pw.length >= 8, pw.length >= 12, /[a-z]/.test(pw) && /[A-Z]/.test(pw), /\d/.test(pw), /[^A-Za-z0-9]/.test(pw)].filter(Boolean).length;
    return points <= 1 ? 0 : points === 2 ? 1 : points <= 4 ? 2 : 3;
  }
  function syncMeter() {
    meter.hidden = !passEl.value;
    if (meter.hidden) return;
    const lvl = level(passEl.value);
    if (meter.dataset.level !== String(lvl)) window.motion.replay(meterLabel, "register-bounce");
    meter.dataset.level = String(lvl);
    barEls.forEach((bar, i) => bar.classList.toggle("is-on", i <= lvl));
    meterLabel.textContent = t(`register.strength_${lvl}`);
  }
  passEl.addEventListener("input", syncMeter);
  syncMeter();

  const googleLogo = el("img");
  googleLogo.src = "../../assets/logo-google.svg";
  googleLogo.alt = "";
  const googleButton = window.buttonModule.renderButton({
    label: t("register.google"),
    variant: "outline",
    iconNode: googleLogo,
    onClick: () => {
      window.buttonModule.setButtonLoading(googleButton, true);
      window.mockNetwork.delay().then(() => {
        startGoogle();
        window.toastModule.showToast({ message: t("register.google_toast").replace("{email}", googleUser.username), icon: "check" });
        switchToGoogle();
      });
    },
  });
  const or = el("div", "register-or");
  or.appendChild(el("span", "", t("login.or")));

  const node = el("div", "register-panel");
  node.append(head(1), window.inputModule.renderInputStack([emailField, passField]), meter, or, googleButton);

  return {
    node,
    validate() {
      const email = emailEl.value.trim().toLowerCase();
      window.inputModule.clearFieldError(emailEl);
      window.inputModule.clearFieldError(passEl);
      let bad = null;
      if (!email) bad = [emailEl, "register.email_required"];
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad = [emailEl, "register.email_invalid"];
      else if (window.storage.isEmailTaken(email)) bad = [emailEl, "register.email_taken"];
      else if (!passEl.value) bad = [passEl, "register.password_required"];
      else if (passEl.value.length < 8) bad = [passEl, "register.password_short"];
      if (bad) {
        window.inputModule.setFieldError(bad[0], t(bad[1]));
        bad[0].focus();
        return false;
      }
      state.email = email;
      state.password = passEl.value;
      return true;
    },
  };
}

function stepCallsign() {
  const chips = window.chipsModule.renderChips({
    variant: "bubble",
    ariaLabel: t("register.category_label"),
    activeId: state.category,
    items: CATEGORIES.map((id) => ({ id, label: t(`register.category_${id}`) })),
    onChange: (id) => {
      state.category = id;
    },
  });
  const nickField = window.inputModule.renderInput({ id: "reg-nickname", label: t("register.nickname_label"), placeholder: t("register.nickname_placeholder"), name: "nickname", icon: "profile", required: true });
  const nickEl = inputOf(nickField);
  nickEl.maxLength = 24;
  nickEl.value = state.nickname;
  const dice = window.textButtonModule.renderTextButton({
    label: t("register.random"),
    icon: "refresh",
    onClick: () => {
      nickEl.value = randomCallsign();
      window.inputModule.clearFieldError(nickEl);
      window.motion.replay(nickField, "register-bounce");
    },
  });
  if (!state.nickname) nickEl.value = "";

  const node = el("div", "register-panel");
  node.append(head(2), group(t("register.category_label"), chips), window.inputModule.renderInputStack([nickField]), dice);

  return {
    node,
    validate() {
      window.inputModule.clearFieldError(nickEl);
      const value = nickEl.value.trim();
      if (!value || value.length < 3) {
        window.inputModule.setFieldError(nickEl, t(value ? "register.nickname_length" : "register.nickname_required"));
        nickEl.focus();
        return false;
      }
      state.nickname = value;
      return true;
    },
  };
}

function stepAvatar() {
  const preview = el("div", "register-preview");
  function drawPreview() {
    const node = avatarNode(state.avatar, true);
    preview.replaceChildren(node);
    window.motion.replay(node, "register-bounce");
  }

  function picker(items, key, render, labelKey, className) {
    const row = el("div", className);
    const buttons = items.map((value) => {
      const button = el("button", render.className);
      button.type = "button";
      render.fill(button, value);
      button.addEventListener("click", () => {
        state.avatar[key] = value;
        sync();
        drawPreview();
      });
      row.appendChild(button);
      return [button, value];
    });
    function sync() {
      buttons.forEach(([button, value]) => button.setAttribute("aria-pressed", String(state.avatar[key] === value)));
    }
    sync();
    row.sync = sync;
    return row;
  }

  const bgRow = picker(BACKGROUNDS, "background", {
    className: "register-swatch",
    fill: (button, value) => {
      button.classList.add(`register-swatch--${value}`);
      button.setAttribute("aria-label", t(`register.bg_${value}`));
    },
  }, "register.bg_label", "register-swatches");
  const charRow = picker(CHARACTERS, "character", {
    className: "register-character",
    fill: (button, value) => {
      button.textContent = value;
    },
  }, "register.character_label", "register-characters");

  const dice = window.textButtonModule.renderTextButton({
    label: t("register.random"),
    icon: "refresh",
    onClick: () => {
      state.avatar.background = pick(BACKGROUNDS);
      state.avatar.character = pick(CHARACTERS);
      bgRow.sync();
      charRow.sync();
      drawPreview();
    },
  });
  drawPreview();

  const node = el("div", "register-panel");
  node.append(head(3), preview, group(t("register.bg_label"), bgRow, dice), group(t("register.character_label"), charRow));
  return { node, validate: () => true };
}

function stepOath() {
  const who = el("div", "register-who");
  const info = el("div");
  info.append(el("p", "register-who-name", state.nickname), el("p", "register-who-meta", t(`register.category_${state.category}`)));
  who.append(avatarNode(state.avatar, false), info);

  const inviteField = window.inputModule.renderInput({ id: "reg-invite", label: t("register.invite_label"), placeholder: t("register.invite_placeholder"), name: "invite", icon: "users" });
  const inviteEl = inputOf(inviteField);
  inviteEl.value = state.invite;
  const errorSlot = el("div", "register-error");
  const terms = window.toggleModule.renderToggle({
    id: "reg-terms",
    label: t("register.terms_label"),
    description: t("register.terms_description"),
    checked: state.terms,
    onChange: (checked) => {
      state.terms = checked;
      errorSlot.replaceChildren();
    },
  });

  const node = el("div", "register-panel");
  node.append(head(4), who, window.inputModule.renderInputStack([inviteField]), terms, errorSlot);
  return {
    node,
    validate() {
      state.invite = inviteEl.value.trim();
      if (!state.terms) {
        errorSlot.replaceChildren(window.motion.fadeIn(window.bannerModule.renderBanner({ text: t("register.terms_required"), variant: "warning", icon: "exclamationmark-circle" })));
        return false;
      }
      return true;
    },
  };
}

// ---- Wizard ------------------------------------------------------------------------------

let steps = [];
let index = 0;
let current = null;
const segments = document.getElementById("register-segments");
const stepLabel = document.getElementById("register-step-label");
const readiness = document.getElementById("register-readiness");
let shownPercent = 0;

function buildSteps() {
  steps = googleUser ? [stepCallsign, stepAvatar, stepOath] : [() => stepAccount(onGoogle), stepCallsign, stepAvatar, stepOath];
  segments.replaceChildren(...steps.map(() => el("span", "register-seg")));
}

function onGoogle() {
  buildSteps();
  index = 0;
  render();
}

function paintProgress() {
  const total = steps.length;
  Array.from(segments.children).forEach((seg, i) => {
    seg.classList.toggle("is-done", i < index);
    seg.classList.toggle("is-active", i === index);
  });
  const percent = Math.round((index / total) * 100);
  segments.setAttribute("aria-valuenow", String(percent));
  stepLabel.textContent = t("register.step_of").replace("{n}", index + 1).replace("{total}", total);
  const from = shownPercent;
  shownPercent = percent;
  if (from === percent) readiness.textContent = `${percent}%`;
  else window.motion.countUp(readiness, percent, (n) => `${Math.round(n)}%`, { fromRatio: from / percent });
}

let nextButton = null;
function render() {
  current = steps[index]();
  content.replaceChildren(window.motion.fadeIn(current.node));
  const last = index === steps.length - 1;
  nextButton = window.buttonModule.renderButton({
    label: t(last ? "register.create" : "register.next"),
    iconNode: last ? window.iconModule.renderIcon("rocket") : undefined,
    onClick: onNext,
  });
  actions.replaceChildren(nextButton);
  paintProgress();
}

function player() {
  return { nickname: state.nickname, avatar: { ...state.avatar }, categoryLabel: t(`register.category_${state.category}`) };
}

function createAccount() {
  const profile = { nickname: state.nickname, category: state.category, avatar: { ...state.avatar }, inviteCode: state.invite };
  const user = googleUser ? window.storage.completeProfile(googleUser.id, profile) : window.storage.registerUser({ email: state.email, password: state.password, ...profile });
  window.storage.setCurrentUser(user.id);
  return user;
}

function startForge() {
  actions.replaceChildren();
  window.registerForge
    .run({
      page,
      content,
      player: player(),
      create: createAccount,
      onEnter: (button) => {
        window.buttonModule.setButtonLoading(button, true);
        window.motion.playOut(document.getElementById("register-warp"), "register-warp--go", () => {
          window.location.href = "../home/home.html";
        });
      },
    })
    .catch(() => {
      window.toastModule.showToast({ message: t("register.toast_error"), icon: "exclamationmark-circle" });
      render();
    });
}

function onNext() {
  if (!current.validate()) return;
  if (index === steps.length - 1) return startForge();
  window.rewardBurst.play({ origin: nextButton, label: t("register.reward_step").replace("{n}", Math.round(100 / steps.length)) });
  index += 1;
  render();
}

function goBack() {
  if (index > 0) {
    index -= 1;
    render();
    return;
  }
  if (googleUser) window.storage.logout();
  window.pageTransition.go("../login/login.html");
}

const backButton = el("button", "register-back");
backButton.type = "button";
backButton.setAttribute("aria-label", t("register.back"));
backButton.appendChild(window.iconModule.renderIcon("back"));
backButton.addEventListener("click", goBack);
document.getElementById("register-back").replaceWith(backButton);

buildSteps();
render();

if (!window.iphoneFrame.isRealMobileDevice()) {
  document.body.appendChild(window.iphoneFrame.renderIphoneFrame(document.getElementById("screen-content")));
  document.body.classList.add("has-iphone-frame");
}

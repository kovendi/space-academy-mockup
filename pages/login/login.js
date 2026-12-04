window.i18n.initI18n();
const t = window.i18n.t;

document.querySelectorAll("[data-i18n]").forEach((el) => {
  el.textContent = t(el.dataset.i18n);
});

// App mark: the Space Academy emblem.
const logo = document.getElementById("login-logo");
const logoImg = document.createElement("img");
logoImg.src = "../../assets/space-academy-logo.svg";
logoImg.alt = "";
logo.appendChild(logoImg);

document.getElementById("login-fields").appendChild(
  window.inputModule.renderInputStack([
    window.inputModule.renderInput({
      id: "login-username",
      label: t("login.username_label"),
      placeholder: t("login.username_placeholder"),
      name: "username",
      icon: "mail",
      required: true,
    }),
    window.inputModule.renderInput({
      id: "login-password",
      label: t("login.password_label"),
      type: "password",
      placeholder: t("login.password_placeholder"),
      name: "password",
      icon: "lock",
      required: true,
    }),
  ]),
);

const submitButton = window.buttonModule.renderButton({
  label: t("login.submit_button"),
  variant: "primary",
  type: "submit",
});
document.getElementById("login-submit-button").appendChild(submitButton);

function goHome() {
  window.location.href = "../home/home.html";
}

function goTo(url) {
  if (window.pageTransition) window.pageTransition.go(url);
  else window.location.href = url;
}

const usernameInput = document.getElementById("login-username");
const passwordInput = document.getElementById("login-password");
const errorSlot = document.getElementById("login-error");
// The submit button is disabled while a field is empty and during a lockout.
let locked = false;
const syncSubmit = window.buttonModule.requireFilled(submitButton, [usernameInput, passwordInput], () => !locked);

// Validation runs in JS (the form is `novalidate`): empty fields get an inline message.
function validateFields() {
  window.inputModule.clearFieldError(usernameInput);
  window.inputModule.clearFieldError(passwordInput);
  let firstInvalid = null;
  if (!usernameInput.value.trim()) {
    window.inputModule.setFieldError(usernameInput, t("login.username_required"));
    firstInvalid = usernameInput;
  }
  if (!passwordInput.value) {
    window.inputModule.setFieldError(passwordInput, t("login.password_required"));
    firstInvalid = firstInvalid || passwordInput;
  }
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

function showLoginError(messageKey) {
  window.buttonModule.setButtonLoading(submitButton, false);
  const banner = window.bannerModule.renderBanner({
    text: t(messageKey),
    variant: "warning",
    icon: "exclamationmark-circle",
  });
  errorSlot.replaceChildren(window.motion.fadeIn(banner));
  passwordInput.focus();
  passwordInput.select();
}

// After five failed attempts the button locks for 5, 10, 30, then 60 seconds; the lock
// lives in storage, so a reload does not skip it.
function showLock(seconds) {
  locked = true;
  syncSubmit();
  const banner = window.bannerModule.renderBanner({ text: "", variant: "warning", icon: "clock" });
  errorSlot.replaceChildren(banner);
  window.mockNetwork.countdown(
    seconds,
    (left) => {
      banner.querySelector(".banner-text").textContent = t("login.locked").replace("{seconds}", left);
    },
    () => {
      locked = false;
      syncSubmit();
      errorSlot.replaceChildren();
    },
  );
}

function applyExistingLock() {
  const seconds = window.storage.getLoginLockSeconds();
  if (seconds > 0) showLock(seconds);
}
applyExistingLock();

function signIn(username, password) {
  return window.mockNetwork.request("login", () => {
    const user = window.storage.findUserByUsername(username);
    return user && user.password === password ? user : null;
  });
}

document.getElementById("login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  errorSlot.replaceChildren();
  if (window.storage.getLoginLockSeconds() > 0) return applyExistingLock();
  if (!validateFields()) return;

  window.buttonModule.setButtonLoading(submitButton, true);
  signIn(usernameInput.value.trim(), passwordInput.value)
    .then((user) => {
      if (!user) {
        const lockSeconds = window.storage.registerLoginFailure();
        if (lockSeconds > 0) {
          window.buttonModule.setButtonLoading(submitButton, false);
          showLock(lockSeconds);
        } else {
          showLoginError("login.error");
        }
        return;
      }
      window.storage.clearLoginFailures();
      window.storage.setCurrentUser(user.id);
      goHome();
    })
    .catch(() => showLoginError("state.error_message"));
});

// ---- Language switch ------------------------------------------------------------------

document.getElementById("login-lang").appendChild(
  window.chipsModule.renderChips({
    variant: "segmented",
    ariaLabel: t("login.language"),
    activeId: window.i18n.getLanguage(),
    items: [
      { id: "hu", label: "HU" },
      { id: "en", label: "EN" },
    ],
    onChange: (code) => {
      window.i18n.setLanguage(code);
      window.location.reload();
    },
  }),
);

// ---- Google (mock: a random gmail address, then the profile setup) ----------------------

const googleLogo = document.createElement("img");
googleLogo.src = "../../assets/logo-google.svg";
googleLogo.alt = "";
const googleButton = window.buttonModule.renderButton({
  label: t("login.google"),
  variant: "outline",
  iconNode: googleLogo,
  onClick: () => {
    window.buttonModule.setButtonLoading(googleButton, true);
    window.mockNetwork
      .request("login-google", () => window.storage.signInWithGoogle())
      .then((user) => {
        window.storage.setCurrentUser(user.id);
        window.toastModule.showToast({ message: t("login.google_toast").replace("{email}", user.username), icon: "check" });
        goTo("../register/register.html?google=1");
      })
      .catch(() => {
        window.buttonModule.setButtonLoading(googleButton, false);
        showLoginError("state.error_message");
      });
  },
});
document.getElementById("login-google").appendChild(googleButton);

// ---- Links: register, forgot password ---------------------------------

function sheetForm(children) {
  const form = document.createElement("form");
  form.className = "login-sheet-form";
  form.noValidate = true;
  form.append(...children);
  return form;
}

function sheetText(key) {
  const p = document.createElement("p");
  p.className = "login-sheet-text";
  p.textContent = t(key);
  return p;
}

function openForgotSheet() {
  const field = window.inputModule.renderInput({ id: "forgot-email", label: t("login.username_label"), placeholder: t("login.username_placeholder"), name: "email", icon: "mail", required: true });
  const emailEl = field.querySelector("input");
  const submit = window.buttonModule.renderButton({ label: t("login.forgot_submit"), type: "submit" });
  window.buttonModule.requireFilled(submit, [emailEl]);
  const form = sheetForm([sheetText("login.forgot_text"), window.inputModule.renderInputStack([field]), submit]);
  const sheet = window.bottomSheetModule.showBottomSheet({ title: t("login.forgot_title"), content: form });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    window.buttonModule.setButtonLoading(submit, true);
    window.mockNetwork.delay().then(() => {
      sheet.close();
      window.toastModule.showToast({ message: t("login.forgot_sent"), icon: "mail" });
    });
  });
}

const links = document.getElementById("login-links");
const registerLink = window.textButtonModule.renderTextButton({ label: t("login.register_link"), onClick: () => goTo("../register/register.html") });
registerLink.classList.add("login-link--accent");
links.append(
  registerLink,
  window.textButtonModule.renderTextButton({ label: t("login.forgot_link"), onClick: openForgotSheet }),
);

if (!window.iphoneFrame.isRealMobileDevice()) {
  document.body.appendChild(window.iphoneFrame.renderIphoneFrame(document.getElementById("screen-content")));
  document.body.classList.add("has-iphone-frame");
}

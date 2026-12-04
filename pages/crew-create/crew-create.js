// Found (or edit) a crew: name, school, class and a flag built from layers
// (color, pattern, emblem) with a live preview. Sub-page of the crew page.
window.i18n.initI18n();
const t = window.i18n.t;
const parts = window.crewParts;
const content = document.getElementById("crew-create-content");
const CREW_URL = "../crew/crew.html";
const isEdit = new URLSearchParams(window.location.search).get("edit") === "1";
const options = window.storage.getCrewOptions();
const state = window.storage.getCrewState();
const existing = isEdit ? window.storage.getMyCrew() : null;
const flag = existing ? Object.assign({}, existing.flag) : { base: "sky", pattern: "split", emblem: "🚀" };
const LAYERS = [
  { id: "base", icon: "shield", label: () => t("crew_create.layer_base") },
  { id: "pattern", icon: "reorder", label: () => t("crew_create.layer_pattern") },
  { id: "emblem", icon: "star", label: () => t("crew_create.layer_emblem") },
];
let activeLayer = "base";

document.getElementById("crew-create-top-appbar").appendChild(
  window.topAppbarModule.renderTopAppbar({
    title: isEdit ? t("crew_create.edit_title") : t("crew_create.title"),
    chip: true,
    onBack: () => window.pageTransition.back(),
  }),
);

function el(tag, className, text) {
  return parts.el(tag, className, text);
}

// ---- Preview -----------------------------------------------------------------------------

const previewFlag = el("span", "crew-create-preview-flag");
const previewName = el("span", "crew-create-preview-name");

function paintPreview(name) {
  previewFlag.replaceChildren(parts.flag(flag, "lg"));
  window.motion.replay(previewFlag, "crew-bounce");
  previewName.textContent = name.trim() || t("crew_create.preview_placeholder");
  previewName.classList.toggle("is-placeholder", !name.trim());
}

function renderPreview() {
  const box = el("section", "crew-create-preview theme-dark");
  box.append(previewFlag, previewName);
  return box;
}

// ---- Flag builder ------------------------------------------------------------------------

const swatches = el("div", "crew-swatches");

function swatchContent(layer, value) {
  if (layer === "emblem") return el("span", "crew-swatch-emoji", value);
  const layers = layer === "base" ? { base: value, pattern: "none", emblem: "" } : { base: flag.base, pattern: value, emblem: "" };
  return parts.flag(layers, "sm");
}

function swatchLabel(layer, value) {
  return layer === "emblem" ? value : t(`crew_create.${layer}_${value}`);
}

function paintSwatches() {
  swatches.replaceChildren();
  options[activeLayer + "s"].forEach((value) => {
    const button = el("button", "crew-swatch");
    button.type = "button";
    button.setAttribute("aria-label", swatchLabel(activeLayer, value));
    button.setAttribute("aria-pressed", String(flag[activeLayer] === value));
    button.appendChild(swatchContent(activeLayer, value));
    button.addEventListener("click", () => {
      flag[activeLayer] = value;
      paintPreview(nameInput.value);
      paintSwatches();
    });
    swatches.appendChild(button);
  });
}

function renderBuilder() {
  const box = el("section", "crew-create-builder");
  box.appendChild(parts.sectionHead(t("crew_create.flag_title"), window.textButtonModule.renderTextButton({ label: t("crew_create.random"), icon: "refresh", onClick: randomize })));
  box.appendChild(
    window.chipsModule.renderChips({
      variant: "segmented",
      ariaLabel: t("crew_create.flag_title"),
      activeId: activeLayer,
      items: LAYERS.map((layer) => ({ id: layer.id, label: layer.label(), icon: layer.icon })),
      onChange: (id) => {
        activeLayer = id;
        paintSwatches();
      },
    }),
  );
  box.appendChild(swatches);
  return box;
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomize() {
  flag.base = pick(options.bases);
  flag.pattern = pick(options.patterns);
  flag.emblem = pick(options.emblems);
  paintPreview(nameInput.value);
  paintSwatches();
}

// ---- Form --------------------------------------------------------------------------------

const nameField = window.inputModule.renderInput({ id: "crew-name", label: t("crew_create.name"), placeholder: t("crew_create.name_placeholder"), icon: "users", maxLength: 24 });
const schoolField = window.inputModule.renderInput({ id: "crew-school", label: t("crew_create.school"), icon: "book" });
const classField = window.inputModule.renderInput({ id: "crew-class", label: t("crew_create.class"), icon: "calendar" });
const nameInput = nameField.querySelector("input");
const schoolInput = schoolField.querySelector("input");
const classInput = classField.querySelector("input");

function renderForm() {
  const form = el("form", "crew-create-form");
  form.noValidate = true;
  form.appendChild(window.inputModule.renderInputStack([nameField, schoolField, classField]));
  form.appendChild(el("p", "crew-hint", t("crew_create.name_hint")));
  const submit = window.buttonModule.renderButton({
    label: isEdit ? t("crew_create.save") : t("crew_create.submit"),
    type: "submit",
    iconNode: window.iconModule.renderIcon(isEdit ? "check" : "rocket"),
  });
  window.buttonModule.requireFilled(submit, [nameInput]);
  form.appendChild(submit);
  nameInput.addEventListener("input", () => paintPreview(nameInput.value));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (name.length < 3 || name.length > 24) {
      window.inputModule.setFieldError(nameInput, t("crew_create.name_error"));
      return;
    }
    window.buttonModule.setButtonLoading(submit, true);
    window.mockNetwork.delay().then(() => {
      const data = { name, school: schoolInput.value.trim(), className: classInput.value.trim(), flag: Object.assign({}, flag) };
      if (isEdit) window.storage.updateCrew(data);
      else window.storage.createCrew(data);
      window.pageTransition.backTo(CREW_URL);
    });
  });
  return form;
}

if (!window.storage.getCurrentUser()) {
  window.location.href = "../login/login.html";
} else if ((isEdit && state.status !== "leader") || (!isEdit && state.status !== "none")) {
  window.location.href = CREW_URL;
} else {
  if (existing) {
    nameInput.value = existing.name;
    schoolInput.value = existing.school;
    classInput.value = existing.className;
  }
  const page = el("div", "crew-create-feed");
  page.append(renderPreview(), renderBuilder(), renderForm());
  content.appendChild(page);
  window.motion.stagger(page);
  paintPreview(nameInput.value);
  paintSwatches();
}

if (!window.iphoneFrame.isRealMobileDevice()) {
  document.body.appendChild(window.iphoneFrame.renderIphoneFrame(document.getElementById("screen-content")));
  document.body.classList.add("has-iphone-frame");
}

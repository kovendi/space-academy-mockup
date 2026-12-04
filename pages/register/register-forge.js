// Account forge: after the last wizard step the account is "built" piece by piece. The avatar
// starts as a dim blueprint, four jobs tick off one after another (the ring fills and the avatar
// lights up each time), then the cadet card is printed, a big reward burst fires and the way into
// mission control opens with a warp jump. Sequencing goes through mockNetwork.delay (the only
// timer allowed); the ring and the glow are CSS driven by data-stage.
window.registerForge = (function () {
  const t = window.i18n.t;
  const JOBS = 4;
  const JOB_MS = 900;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function buzz(pattern) {
    if (navigator.vibrate) navigator.vibrate(pattern);
  }

  function renderCard(player, cadetId) {
    const card = el("div", "register-card");
    [
      ["register.card_rank", t("register.card_rank_value")],
      ["register.card_category", player.categoryLabel],
      ["register.card_id", cadetId],
    ].forEach(([key, value]) => {
      const cell = el("div", "register-card-cell");
      cell.append(el("span", "register-card-key", t(key)), el("span", "register-card-value", value));
      card.appendChild(cell);
    });
    return card;
  }

  // ctx: { page, content, player: { nickname, avatar, categoryLabel }, create: () => user, onEnter }
  async function run(ctx) {
    const { page, content, player } = ctx;
    page.dataset.mode = "forge";

    const root = el("section", "register-forge");
    root.dataset.stage = "0";
    const hero = el("div", "register-forge-hero");
    const avatar = el("span", `register-avatar register-forge-avatar register-avatar--${player.avatar.background}`, player.avatar.character);
    avatar.setAttribute("aria-hidden", "true");
    hero.append(el("span", "register-forge-ring"), avatar);

    const title = el("h1", "register-forge-title", t("register.forge_title"));
    const list = el("ul", "register-steps");
    list.setAttribute("aria-live", "polite");
    const rows = Array.from({ length: JOBS }, (_, i) => {
      const row = el("li", "register-step");
      row.append(el("span", "register-step-mark"), el("span", "", t(`register.forge_step_${i + 1}`)));
      list.appendChild(row);
      return row;
    });
    root.append(hero, title, list);
    content.replaceChildren(window.motion.fadeIn(root));

    try {
      await window.mockNetwork.request("register-create", ctx.create);
    } catch (error) {
      page.dataset.mode = "wizard";
      throw error;
    }

    for (let i = 0; i < JOBS; i++) {
      rows[i].classList.add("is-active");
      await window.mockNetwork.delay(JOB_MS);
      rows[i].classList.replace("is-active", "is-done");
      rows[i].querySelector(".register-step-mark").appendChild(window.iconModule.renderIcon("check"));
      root.dataset.stage = String(i + 1);
      window.motion.replay(avatar, "register-bounce");
      buzz(15);
    }

    // Finished: the card is printed and the account celebrates.
    const cadetId = `SA-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const done = el("div", "register-forge-done");
    const doneTitle = el("h1", "register-forge-title", t("register.forge_done_title").replace("{name}", player.nickname));
    const enter = window.buttonModule.renderButton({ label: t("register.enter"), iconNode: window.iconModule.renderIcon("rocket"), onClick: () => ctx.onEnter(enter) });
    done.append(doneTitle, el("p", "register-forge-text", t("register.forge_done_text")), renderCard(player, cadetId), enter);
    title.remove();
    list.replaceWith(window.motion.fadeIn(done));
    window.rewardBurst.play({ origin: hero, label: t("register.reward_badge") });
    buzz([30, 40, 60]);
  }

  return { run };
})();

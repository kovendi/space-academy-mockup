// Article page pieces: header, text body and the reward block. window.articleBody.
// Everything is built with DOM calls (no innerHTML); **bold** in a paragraph becomes <strong>.

window.articleBody = (function () {
  const t = window.i18n.t;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function format(key, values) {
    return Object.keys(values).reduce((text, name) => text.replace("{" + name + "}", values[name]), t(key));
  }

  function paragraph(text) {
    const p = el("p", "article-p");
    text.split("**").forEach((part, i) => {
      if (!part) return;
      p.appendChild(i % 2 ? el("strong", "", part) : document.createTextNode(part));
    });
    return p;
  }

  function renderHeader(article) {
    const head = el("header", "article-head");
    const tags = el("div", "article-tags");
    tags.append(el("span", "article-topic", article.topicInfo.emoji + " " + article.topicInfo.name));
    const track = el("span", "article-tag", article.trackInfo.name);
    track.style.setProperty("--tone", "var(--chart-" + article.trackInfo.tone + ")");
    tags.append(track);
    const meta = el("div", "article-meta");
    meta.append(el("span", "", format("article.minutes", { m: article.minutes })));
    head.append(tags, el("h1", "article-title", article.title), meta);
    return head;
  }

  function renderText(article) {
    const text = el("div", "article-text");
    article.body.forEach((block) => {
      text.appendChild(typeof block === "string" ? paragraph(block) : el("h2", "article-h", block.h));
    });
    return text;
  }

  // The badge in the header that tells the point was already banked.
  function renderReadBadge(points) {
    const badge = el("span", "article-read-badge");
    badge.append(window.iconModule.renderIcon("check"), el("span", "", format("article.read_badge", { n: points })));
    return badge;
  }

  // Reward block: the claim button before reading, the "points earned" panel after.
  // Game-style claim button: a fill bar charges while the player reads, then it unlocks with a glow.
  // Locked uses aria-disabled (not `disabled`) so a tap still answers with a shake and a toast.
  function renderClaim(article, onClaim, secondsLeft, totalSeconds) {
    const block = el("section", "article-reward article-reward--claim");
    const button = window.buttonModule.renderButton({ label: "" });
    button.classList.add("article-claim");
    const fill = el("span", "article-claim-fill");
    fill.setAttribute("aria-hidden", "true");
    const label = button.querySelector(".app-button-label");
    label.classList.add("article-claim-label");
    const star = window.iconModule.renderIcon("star");
    star.classList.add("article-claim-star");
    button.prepend(fill, star);
    const hint = el("p", "article-claim-hint");
    let locked = secondsLeft > 0;
    button.addEventListener("click", () => {
      if (!locked) return onClaim(button);
      window.motion.replay(button, "is-denied");
      window.toastModule.showToast({ message: format("article.toast_wait", { s: button.dataset.left }), icon: "clock" });
    });
    function update(left) {
      const wasLocked = locked;
      locked = left > 0;
      button.dataset.left = left;
      button.classList.toggle("is-locked", locked);
      button.classList.toggle("is-ready", !locked);
      button.setAttribute("aria-disabled", String(locked));
      fill.style.setProperty("--p", String(1 - left / totalSeconds));
      label.textContent = locked ? format("article.cta_wait", { s: left, n: article.points }) : format("article.cta_read", { n: article.points });
      hint.textContent = format(locked ? "article.claim_hint" : "article.claim_ready", { n: article.points });
      if (wasLocked && !locked) window.motion.replay(button, "is-unlocked");
    }
    update(secondsLeft);
    block.append(button, hint);
    return { node: block, update };
  }

  function renderEarned(article, { onAgain, onList, celebrate }) {
    const block = el("section", "article-reward article-reward--earned");
    if (celebrate) block.classList.add("is-celebrating");
    const seal = el("span", "article-seal");
    seal.appendChild(window.iconModule.renderIcon("check"));
    const points = el("span", "article-points", format("article.reward", { n: article.points }));
    const title = el("h2", "article-earned-title", t("article.done_title"));
    const message = el("p", "article-earned-message", t("article.done_message"));
    const actions = el("div", "article-earned-actions");
    actions.append(
      window.buttonModule.renderButton({ label: t("article.read_again"), variant: "secondary", onClick: onAgain }),
      window.textButtonModule.renderTextButton({ label: t("article.back_to_list"), icon: "back", onClick: onList }),
    );
    block.append(seal, points, title, message, actions);
    if (celebrate) window.motion.countUp(points, article.points, (n) => format("article.reward", { n: Math.round(n) }));
    return block;
  }

  return { renderHeader, renderText, renderReadBadge, renderClaim, renderEarned };
})();

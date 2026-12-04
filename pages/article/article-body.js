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
  function renderClaim(article, onClaim) {
    const block = el("section", "article-reward article-reward--claim");
    const button = window.buttonModule.renderButton({ label: format("article.cta_read", { n: article.points }), onClick: () => onClaim(button) });
    button.classList.add("article-claim");
    block.appendChild(button);
    return block;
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

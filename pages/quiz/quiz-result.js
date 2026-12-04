// Quiz page: the result view, a choreographed reward. A win plays out step by step (medal,
// stars lighting one by one with a burst each, the points rolling up and landing with a big
// burst, season total, badge progress); a miss gets an encouraging screen with what to look
// over and a clear next step. Steps wait for each other via animationend, never timers.
// Adds renderResult to window.quizSections.

window.quizSections = window.quizSections || {};

(function () {
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function fill(template, values) {
    return Object.keys(values).reduce((text, key) => text.replace(`{${key}}`, values[key]), template);
  }

  function formatTime(ms) {
    const total = Math.round(ms / 1000);
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
  }

  // Resolves when `node` has finished the animation its new class starts (at once if none).
  function play(node, className) {
    return new Promise((resolve) => {
      node.classList.add(className);
      if (getComputedStyle(node).animationName === "none") { resolve(); return; }
      node.addEventListener("animationend", function done(event) {
        if (event.target !== node) return;
        node.removeEventListener("animationend", done);
        resolve();
      });
    });
  }

  function reveal(nodes) {
    nodes.filter(Boolean).forEach((node) => { node.hidden = false; });
    window.motion.stagger(nodes.filter(Boolean));
  }

  function renderHero(r, timeUp, ms) {
    const t = window.i18n.t;
    const win = r.verdict !== "fail";
    const hero = el("header", "quiz-hero");
    const medal = el("div", "quiz-medal");
    medal.appendChild(window.iconModule.renderIcon(win ? "trophy" : "rocket"));
    const key = win ? r.verdict : "fail";
    const subKey = !win && r.correct === 0 ? "quiz.res_fail_zero_sub" : `quiz.res_${key}_sub`;
    const chips = el("div", "quiz-hero-chips");
    chips.append(el("span", "quiz-chip", fill(t("quiz.res_correct"), { correct: r.correct, total: r.total })));
    if (ms > 0) chips.append(el("span", "quiz-chip", fill(t("quiz.res_time"), { time: formatTime(ms) })));
    if (r.newBest && !r.firstFinish && win) chips.append(el("span", "quiz-chip quiz-chip--gold", t("quiz.res_new_best")));
    hero.append(medal, el("h2", "quiz-hero-title", t(`quiz.res_${key}_title`)), el("p", "quiz-hero-sub", t(subKey)), chips);
    if (timeUp) hero.appendChild(window.bannerModule.renderBanner({ text: `${t("quiz.timeup_title")} ${t("quiz.timeup_message")}`, variant: "warning", icon: "clock" }));
    return { hero, medal };
  }

  function renderStars(r, quiz) {
    const row = el("div", "quiz-stars");
    row.setAttribute("role", "img");
    row.setAttribute("aria-label", `${r.stars} / ${window.missionLogic.MAX_STARS}`);
    const stars = Array.from({ length: window.missionLogic.MAX_STARS }, (_, i) => {
      const star = el("span", "quiz-star");
      star.appendChild(window.iconModule.renderIcon("star-filled"));
      star.setAttribute("title", window.i18n.t(`mission.star_${window.missionLogic.STAR_SLOTS[i]}`));
      if (r.slots[i] && !r.newSlots.includes(i)) star.classList.add("quiz-star--kept");
      return star;
    });
    row.append(...stars);
    return { row, stars };
  }

  function renderHint(r, quiz) {
    const t = window.i18n.t;
    const lines = [];
    if (r.stars >= window.missionLogic.MAX_STARS) lines.push(t("quiz.res_all_stars"));
    else {
      if (!r.slots[0]) lines.push(fill(t(r.unread === 1 ? "quiz.res_star_read_one" : "quiz.res_star_read"), { n: r.unread }));
      if (!r.slots[1]) lines.push(t("quiz.res_star_solved"));
      else if (!r.slots[2]) lines.push(t("quiz.res_star_perfect"));
    }
    lines.push(r.triesLeft > 0 ? fill(t("quiz.res_tries_left"), { n: r.triesLeft }) : t("quiz.res_no_tries"));
    const box = el("div", "quiz-hint");
    lines.forEach((line) => box.appendChild(el("p", "quiz-hint-line", line)));
    return box;
  }

  function renderPoints(r) {
    const t = window.i18n.t;
    const box = el("section", "quiz-points");
    const value = el("span", "quiz-points-value");
    const label = el("span", "quiz-points-label", t("quiz.res_points"));
    if (r.earned > 0) {
      value.textContent = "+0";
      const lines = el("div", "quiz-points-lines");
      lines.appendChild(el("span", "", fill(t("quiz.res_breakdown"), { n: r.correct, total: r.total })));
      box.append(value, label, lines);
    } else {
      box.classList.add("quiz-points--none");
      value.textContent = "0";
      box.append(value, label, el("p", "quiz-points-note", t(r.points > 0 ? "quiz.res_no_gain" : "quiz.res_no_points")));
    }
    return { box, value };
  }

  function renderSeason(season) {
    const row = el("div", "quiz-season");
    const value = el("span", "quiz-season-value", season.from.toLocaleString(document.documentElement.lang));
    row.append(window.iconModule.renderIcon("sparkles"), el("span", "quiz-season-label", window.i18n.t("quiz.res_season")), value);
    return { row, value };
  }

  function renderBadge(gain) {
    const t = window.i18n.t;
    const row = el("div", "quiz-badge");
    row.style.setProperty("--from", `${Math.round((gain.from / gain.target) * 100)}%`);
    row.style.setProperty("--to", `${Math.min(100, Math.round((gain.to / gain.target) * 100))}%`);
    const head = el("div", "quiz-badge-head");
    head.append(window.iconModule.renderIcon(gain.icon), el("span", "quiz-badge-name", gain.name), el("span", "quiz-badge-count", `${gain.to} / ${gain.target}`));
    const track = el("div", "quiz-badge-track");
    track.appendChild(el("span", "quiz-badge-fill"));
    row.append(head, track);
    if (gain.to >= gain.target && gain.from < gain.target) row.appendChild(el("p", "quiz-badge-star", t("quiz.res_badge_star")));
    return row;
  }

  function renderReview(questions, answers, onlyMissed) {
    const t = window.i18n.t;
    const list = el("ol", "quiz-review");
    questions.forEach((q, i) => {
      const given = answers[i];
      if (onlyMissed && given && given.correct) return;
      const item = el("li", `quiz-review-item ${given && given.correct ? "quiz-review-item--right" : "quiz-review-item--wrong"}`);
      const status = el("span", "quiz-review-status");
      status.append(window.iconModule.renderIcon(given && given.correct ? "check" : "close"), document.createTextNode(t(given && given.correct ? "quiz.res_right_label" : "quiz.res_wrong_label")));
      item.append(status, el("p", "quiz-review-q", q.q));
      if (given && !given.correct) item.appendChild(el("p", "quiz-review-given", fill(t("quiz.res_your_answer"), { answer: q.o[given.choice] })));
      if (!given) item.appendChild(el("p", "quiz-review-given", t("quiz.res_unanswered")));
      if (!given || !given.correct) item.appendChild(el("p", "quiz-review-right", fill(t("quiz.right_answer"), { answer: q.o[q.a] })));
      item.appendChild(el("p", "quiz-review-why", q.why));
      list.appendChild(item);
    });
    return list;
  }

  function renderActions(ctx) {
    const t = window.i18n.t;
    const r = ctx.summary;
    const box = el("div", "quiz-actions");
    const add = (label, variant, icon, onClick) => box.appendChild(window.buttonModule.renderButton({
      label, variant, iconNode: icon ? window.iconModule.renderIcon(icon) : null, onClick,
    }));
    const canRetry = r.triesLeft > 0 && r.stars < window.missionLogic.MAX_STARS;
    if (r.verdict !== "fail") {
      if (ctx.next) add(t("quiz.cta_next"), "primary", "rocket", ctx.onNext);
      else add(t("quiz.cta_map"), "primary", "rocket", ctx.onMap);
      if (canRetry) add(t("quiz.cta_retry"), "secondary", "refresh", ctx.onRetry);
      if (ctx.next) add(t("quiz.cta_map"), "outline", null, ctx.onMap);
    } else {
      if (r.triesLeft > 0) add(t("quiz.cta_retry"), "primary", "refresh", ctx.onRetry);
      if (ctx.quiz.articles.length) add(t("quiz.cta_articles"), r.triesLeft > 0 ? "secondary" : "primary", "book", ctx.onArticles);
      add(t("quiz.cta_map"), r.triesLeft > 0 || ctx.quiz.articles.length ? "outline" : "primary", null, ctx.onMap);
    }
    return box;
  }

  // ctx: { quiz, summary, questions, answers, timeUp, ms, season: {from,to}, badges: [], next,
  //        onRetry, onNext, onMap, onArticles }
  function renderResult(ctx) {
    const t = window.i18n.t;
    const r = ctx.summary;
    const win = r.verdict !== "fail";
    const root = el("div", `quiz-result quiz-result--${r.verdict}`);
    const { hero, medal } = renderHero(r, ctx.timeUp, ctx.ms);
    const { row: starRow, stars } = renderStars(r, ctx.quiz);
    const points = renderPoints(r);
    const season = renderSeason(ctx.season);
    const badges = ctx.badges.map(renderBadge);
    const hint = renderHint(r, ctx.quiz);

    const reviewBox = el("section", "quiz-review-box");
    const reviewList = renderReview(ctx.questions, ctx.answers, !win);
    reviewList.hidden = win;
    const reviewTitle = el("h3", "quiz-review-title", t(win ? "quiz.res_review" : "quiz.res_review_fail"));
    let toggle = null;
    if (win) {
      toggle = el("button", "quiz-review-toggle");
      toggle.type = "button";
      toggle.setAttribute("aria-expanded", "false");
      toggle.append(reviewTitle, window.iconModule.renderIcon("chevron-down"));
      toggle.addEventListener("click", () => {
        const open = reviewList.hidden;
        reviewList.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
        toggle.classList.toggle("quiz-review-toggle--open", open);
        if (open) window.motion.fadeIn(reviewList);
      });
      reviewBox.append(toggle, reviewList);
    } else {
      reviewBox.append(reviewTitle, reviewList);
      if (!reviewList.children.length) reviewBox.hidden = true;
    }

    const actions = renderActions(ctx);
    const later = [points.box, season.row, ...badges, hint, reviewBox, actions];
    later.forEach((node) => { node.hidden = true; });
    root.append(hero, starRow, ...later);

    // The choreography. Runs once the view is in the page.
    async function run() {
      await play(medal, "quiz-medal--in");
      for (const i of r.newSlots) {
        await play(stars[i], "quiz-star--lit");
        window.rewardBurst.play({ origin: stars[i] });
      }
      if (win || r.earned > 0) {
        points.box.hidden = false;
        window.motion.fadeIn(points.box);
        if (r.earned > 0) {
          window.motion.countUp(points.value, r.earned, (n) => `+${Math.round(n)}`, { fromRatio: 0 });
          await play(points.value, "quiz-points-value--land");
          window.rewardBurst.play({ origin: points.value, label: `+${r.earned} ${t("quiz.res_points")}` });
        }
        season.value.textContent = ctx.season.to.toLocaleString(document.documentElement.lang);
        window.motion.countUp(season.value, ctx.season.to, (n) => Math.round(n).toLocaleString(document.documentElement.lang), { fromRatio: ctx.season.from / Math.max(1, ctx.season.to) });
      }
      reveal([season.row, ...badges, hint, reviewBox, actions].filter((n) => win || n !== season.row || r.earned > 0));
      if (badges.some((b) => b.querySelector(".quiz-badge-star"))) {
        window.rewardBurst.play({ origin: badges.find((b) => b.querySelector(".quiz-badge-star")), label: t("quiz.res_badge_star") });
      }
    }

    return { node: root, run };
  }

  window.quizSections.renderResult = renderResult;
})();

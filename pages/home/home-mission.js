// Home daily mission card: streak banner, points bar, task list and the next-task button.
// Adds renderMission to window.homeSections.

window.homeSections = window.homeSections || {};

(function () {
  function taskKey(kind) {
    return "home.task_" + kind;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  let homeData = null;

  // Task -> screen: reading goes to the article in progress (or the suggested one), quizzes to the mission map.
  function openTask(kind) {
    if (kind === "quiz") return window.pageTransition.go("../mission/mission.html");
    const articles = (homeData && homeData.home.articles) || [];
    const article = window.homeLogic.resumeArticle(articles) || window.homeLogic.suggestedArticle(articles);
    window.pageTransition.go(
      article ? "../article/article.html?id=" + encodeURIComponent(article.articleId) + "&from=home" : "../knowledge/knowledge.html"
    );
  }

  function renderStreakBanner(streak, state) {
    const t = window.i18n.t;
    if (state === "at-risk") {
      return window.bannerModule.renderBanner({
        text: t("home.streak_at_risk").replace("{n}", streak.current),
        variant: "warning",
        icon: "flame",
      });
    }
    if (state === "empty") {
      return window.bannerModule.renderBanner({ text: t("home.streak_start"), variant: "info", icon: "flame" });
    }
    return null;
  }

  function renderTask(task, isNext) {
    const t = window.i18n.t;
    const li = el("li");
    const row = el("button", `home-task home-task--${task.done ? "done" : "open"}${isNext ? " home-task--next" : ""}`);
    row.type = "button";
    row.setAttribute("aria-label", t(taskKey(task.kind)) + ", " + t(task.done ? "home.task_done" : "home.task_open"));

    const mark = el("span", "home-task-mark");
    if (task.done) {
      const check = window.iconModule.renderIcon("check");
      check.setAttribute("aria-hidden", "true");
      mark.appendChild(check);
    }
    row.appendChild(mark);
    row.appendChild(el("span", "home-task-title", t(taskKey(task.kind))));
    if (isNext) row.appendChild(el("span", "home-task-tag", t("home.task_next_tag")));
    row.appendChild(el("span", "home-task-points", t("home.mission_points").replace("{n}", task.reward)));
    row.addEventListener("click", () => openTask(task.kind));
    li.appendChild(row);
    return li;
  }

  function renderTasks(tasks, next) {
    const list = el("ul", "home-tasks");
    tasks.forEach((task) => list.appendChild(renderTask(task, !!next && task.kind === next.kind)));
    return list;
  }

  function renderFooter(s) {
    const t = window.i18n.t;
    if (s.allDone) {
      return window.bannerModule.renderBanner({ text: t("home.mission_all_done"), variant: "info", icon: "check" });
    }
    return window.buttonModule.renderButton({
      label: t("home.mission_cta_next").replace("{task}", t(taskKey(s.next.kind))),
      variant: "primary",
      fullWidth: true,
      onClick: () => openTask(s.next.kind),
    });
  }

  function renderMission(data) {
    homeData = data;
    const t = window.i18n.t;
    const lang = document.documentElement.lang;
    const logic = window.homeLogic;
    const streak = data.profile.streak;
    const s = logic.missionState(data.home.today.tasks);
    const state = logic.streakState(streak);

    const content = el("div", "home-mission");
    const banner = renderStreakBanner(streak, state);
    if (banner) content.appendChild(banner);
    content.appendChild(
      window.progressBarModule.renderProgressBar({
        label: t("home.mission_points_label"),
        valueText: t("home.mission_points_value")
          .replace("{earned}", s.earnedPoints.toLocaleString(lang))
          .replace("{goal}", s.goalPoints.toLocaleString(lang)),
        percent: s.percent,
        layout: "stacked",
        color: "accent",
      })
    );
    content.appendChild(renderTasks(data.home.today.tasks, s.next));
    content.appendChild(renderFooter(s));

    return window.cardModule.renderCard({
      icon: "bolt",
      title: t("home.mission_title"),
      headerRight: el("span", "home-hint", t("home.mission_progress").replace("{done}", s.done).replace("{total}", s.total)),
      content,
    });
  }

  window.homeSections.renderMission = renderMission;
})();

// Quiz page: the playing view (progress segments, timer, score and streak pills, one question
// at a time with instant answer feedback and the "Why?" explanation).
// Adds renderPlay to window.quizSections.

window.quizSections = window.quizSections || {};

(function () {
  const LETTERS = ["A", "B", "C", "D", "E", "F"];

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
    const total = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
  }

  function pick(prefix, count, index) {
    return window.i18n.t(`${prefix}_${(index % count) + 1}`);
  }

  // Segmented progress: one segment per question, tinted by how it went.
  function renderSegments(total) {
    const row = el("div", "quiz-segments");
    row.setAttribute("role", "progressbar");
    row.setAttribute("aria-valuemin", "1");
    row.setAttribute("aria-valuemax", String(total));
    const segments = Array.from({ length: total }, () => el("span", "quiz-segment"));
    row.append(...segments);
    return { row, segments };
  }

  function renderPill(icon, className) {
    const pill = el("span", `quiz-pill ${className}`);
    const label = el("span", "quiz-pill-text");
    pill.append(window.iconModule.renderIcon(icon), label);
    return { pill, label };
  }

  function renderOption(text, index) {
    const button = el("button", "quiz-option");
    button.type = "button";
    const letter = el("span", "quiz-option-letter", LETTERS[index]);
    const label = el("span", "quiz-option-text", text);
    const mark = el("span", "quiz-option-mark");
    mark.setAttribute("aria-hidden", "true");
    button.append(letter, label, mark);
    return button;
  }

  function setMark(button, icon) {
    const mark = button.querySelector(".quiz-option-mark");
    mark.replaceChildren(window.iconModule.renderIcon(icon));
  }

  // Floating "+10" that rises from the tapped answer.
  function floatGain(origin, text) {
    const gain = el("span", "quiz-gain", text);
    origin.appendChild(gain);
    gain.addEventListener("animationend", () => gain.remove());
  }

  // quiz: decorated level; questions: [{ q, o, a, why }]; handlers.onFinish(answers, { timeUp, ms }).
  function renderPlay({ quiz, questions, onFinish }) {
    const t = window.i18n.t;
    const L = window.quizLogic;
    const root = el("div", "quiz-play");
    const answers = [];
    const clock = { limit: quiz.timeLimit * 60000, left: quiz.timeLimit * 60000, spent: 0, running: false, last: 0, frame: 0 };
    let index = 0;
    let points = 0;
    let rightCount = 0;
    let combo = 0;
    let lastSecond = -1;

    const { row: segmentRow, segments } = renderSegments(questions.length);
    const counter = el("span", "quiz-counter");
    const head = el("div", "quiz-head");
    head.append(segmentRow, counter);

    const pills = el("div", "quiz-pills");
    const timer = renderPill("clock", "quiz-pill--timer");
    const score = renderPill("star-filled", "quiz-pill--score");
    const streak = renderPill("flame", "quiz-pill--combo");
    streak.pill.hidden = true;
    score.label.textContent = fill(t("quiz.score"), { n: 0 });
    if (clock.limit > 0) pills.appendChild(timer.pill);
    pills.append(streak.pill, score.pill);

    const stage = el("div", "quiz-stage");
    const feedbackSlot = el("div", "quiz-feedback-slot");
    root.append(head, pills, stage, feedbackSlot);

    // ---- Timer: runs only while a question waits for its answer -------------------------------

    function paintTimer() {
      const second = Math.ceil(clock.left / 1000);
      if (second === lastSecond) return;
      lastSecond = second;
      const text = formatTime(clock.left);
      timer.label.textContent = fill(t("quiz.timer"), { time: text });
      timer.pill.setAttribute("aria-label", fill(t("quiz.timer_aria"), { time: text }));
      timer.pill.classList.toggle("quiz-pill--low", second <= 30);
      timer.pill.classList.toggle("quiz-pill--urgent", second <= 10);
    }

    function tick(now) {
      if (!clock.running) return;
      const dt = now - clock.last;
      clock.last = now;
      clock.spent += dt;
      if (clock.limit > 0) {
        clock.left = Math.max(0, clock.left - dt);
        paintTimer();
        if (clock.left === 0) {
          stop();
          onFinish(answers, { timeUp: true, ms: clock.spent });
          return;
        }
      }
      clock.frame = requestAnimationFrame(tick);
    }

    function resume() {
      if (clock.running) return;
      clock.running = true;
      clock.frame = requestAnimationFrame((now) => {
        clock.last = now;
        clock.frame = requestAnimationFrame(tick);
      });
    }

    function pause() {
      clock.running = false;
      cancelAnimationFrame(clock.frame);
    }

    function stop() {
      pause();
    }

    // ---- Question ----------------------------------------------------------------------------

    function paintProgress() {
      segments.forEach((segment, i) => {
        segment.classList.toggle("quiz-segment--current", i === index);
        segment.classList.toggle("quiz-segment--right", answers[i] && answers[i].correct);
        segment.classList.toggle("quiz-segment--wrong", answers[i] && !answers[i].correct);
      });
      counter.textContent = `${index + 1} / ${questions.length}`;
      segmentRow.setAttribute("aria-valuenow", String(index + 1));
      segmentRow.setAttribute("aria-label", fill(t("quiz.progress_aria"), { n: index + 1, total: questions.length }));
    }

    function paintScore() {
      window.motion.countUp(score.label, points, (n) => fill(t("quiz.score"), { n: Math.round(n) }));
      window.motion.replay(score.pill, "quiz-pill--pop");
    }

    function paintStreak() {
      streak.pill.hidden = combo < 2;
      streak.label.textContent = fill(t("quiz.combo"), { n: combo });
      if (combo >= 2) window.motion.replay(streak.pill, "quiz-pill--pop");
    }

    function showQuestion() {
      const question = questions[index];
      paintProgress();
      const title = el("h2", "quiz-question", question.q);
      const list = el("div", "quiz-options");
      list.setAttribute("role", "group");
      list.setAttribute("aria-label", t("quiz.options_label"));
      const buttons = question.o.map((text, i) => renderOption(text, i));
      buttons.forEach((button, i) => button.addEventListener("click", () => answer(i, buttons)));
      list.append(...buttons);
      stage.replaceChildren(title, list);
      window.motion.fadeIn(title);
      window.motion.stagger(buttons);
      feedbackSlot.replaceChildren();
      resume();
    }

    function answer(choice, buttons) {
      pause();
      const question = questions[index];
      const correct = choice === question.a;
      answers[index] = { choice, correct };
      buttons.forEach((button) => { button.disabled = true; });
      buttons[question.a].classList.add("quiz-option--right");
      setMark(buttons[question.a], "check");
      if (correct) {
        combo += 1;
        const gain = L.pointsFor(quiz, rightCount + 1) - points;
        rightCount += 1;
        points += gain;
        floatGain(buttons[choice], fill(t("quiz.points_gain"), { n: gain }));
        paintScore();
        paintStreak();
        if (combo >= L.COMBO_FROM) window.rewardBurst.play({ origin: buttons[choice], label: fill(t("quiz.combo_burst"), { n: combo }) });
      } else {
        combo = 0;
        buttons[choice].classList.add("quiz-option--wrong");
        setMark(buttons[choice], "close");
        window.motion.replay(buttons[choice], "quiz-option--shake");
        paintStreak();
      }
      buttons.forEach((button, i) => {
        if (i !== choice && i !== question.a) button.classList.add("quiz-option--dim");
      });
      paintProgress();
      showFeedback(question, correct, buttons);
    }

    function showFeedback(question, correct, buttons) {
      const last = index === questions.length - 1;
      const box = el("section", `quiz-feedback ${correct ? "quiz-feedback--right" : "quiz-feedback--wrong"}`);
      box.setAttribute("role", "status");
      const title = el("h3", "quiz-feedback-title");
      title.append(window.iconModule.renderIcon(correct ? "check" : "close"), el("span", "", correct ? pick("quiz.right", 3, index) : pick("quiz.wrong", 3, index)));
      box.appendChild(title);
      if (!correct) box.appendChild(el("p", "quiz-feedback-answer", fill(t("quiz.right_answer"), { answer: question.o[question.a] })));
      const why = el("p", "quiz-feedback-why");
      why.append(el("strong", "", `${t("quiz.why")} `), document.createTextNode(question.why));
      box.appendChild(why);
      const next = window.buttonModule.renderButton({
        label: last ? t("quiz.finish") : t("quiz.next"),
        variant: "primary",
        iconNode: window.iconModule.renderIcon(last ? "trophy" : "chevron-right"),
        onClick: () => advance(last),
      });
      box.appendChild(next);
      feedbackSlot.replaceChildren(box);
      window.motion.fadeIn(box);
      box.scrollIntoView({ block: "nearest", behavior: window.motion.prefersReducedMotion() ? "auto" : "smooth" });
      next.focus({ preventScroll: true });
    }

    function advance(last) {
      if (last) {
        stop();
        onFinish(answers, { timeUp: false, ms: clock.spent });
        return;
      }
      index += 1;
      showQuestion();
    }

    if (clock.limit > 0) paintTimer();
    return { node: root, start: showQuestion, pause, resume, destroy: stop };
  }

  window.quizSections.renderPlay = renderPlay;
})();

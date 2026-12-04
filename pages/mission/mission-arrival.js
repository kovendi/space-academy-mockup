// Mission page: the "you just played this level" moment. Back on the map the camera lands on
// the level, everything else dims, the level pops with a shockwave, the check stamp lands,
// new stars light up one by one (burst each), the points fly out, and then the player's
// avatar rides the road to the next level. A miss gets a gentle wobble and an encouraging
// toast instead. Steps wait for each other via animationend / rAF, never timers.
// Adds prepareArrival to window.missionSections.

window.missionSections = window.missionSections || {};

(function () {
  const ROAD_WAIT_FRAMES = 40;

  const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

  function fill(template, values) {
    return Object.keys(values).reduce((text, key) => text.replace(`{${key}}`, values[key]), template);
  }

  // Resolves when `node` finishes the animation its new class starts (at once if none).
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

  function centerOn(node) {
    node.scrollIntoView({ block: "center", behavior: "auto" });
  }

  async function waitForRoads(map) {
    for (let i = 0; i < ROAD_WAIT_FRAMES && !map.querySelector(".mission-road"); i += 1) await frame();
  }

  // The avatar rides the road pieces between two levels; the screen follows it.
  async function travel(map, from, to) {
    // The road pieces from `from` down the tree to `to` (nothing if `to` is not below `from`).
    const chain = [];
    let at = to;
    while (at && at !== from) {
      chain.unshift(map.querySelector(`.mission-road[data-to="${at.dataset.quizId}"]`));
      at = at.dataset.parentId ? map.querySelector(`[data-quiz-id="${at.dataset.parentId}"]`) : null;
    }
    const pieces = at === from ? chain.filter(Boolean) : [];
    const source = to.querySelector(".mission-avatar");
    if (!pieces.length || !source) return;
    const lengths = pieces.map((piece) => piece.getTotalLength());
    const total = lengths.reduce((sum, n) => sum + n, 0);
    const rider = document.createElement("span");
    rider.className = "mission-traveler";
    rider.appendChild(source.cloneNode(true));
    map.appendChild(rider);
    const duration = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--duration-draw")) || 1400;
    await new Promise((resolve) => {
      let start = null;
      function step(now) {
        if (start === null) start = now;
        const progress = Math.min(1, (now - start) / duration);
        let at = (1 - Math.pow(1 - progress, 3)) * total;
        let index = 0;
        while (index < pieces.length - 1 && at > lengths[index]) { at -= lengths[index]; index += 1; }
        const point = pieces[index].getPointAtLength(Math.min(at, lengths[index]));
        rider.style.setProperty("--tx", point.x);
        rider.style.setProperty("--ty", point.y);
        rider.scrollIntoView({ block: "center", behavior: "auto" });
        if (progress < 1) requestAnimationFrame(step);
        else resolve();
      }
      requestAnimationFrame(step);
    });
    rider.remove();
  }

  // Sets up the pre-animation state (so nothing flashes), returns { run } or null.
  function prepareArrival(feed, arrival) {
    const t = window.i18n.t;
    const map = feed.querySelector(".mission-map");
    const node = feed.querySelector(`[data-quiz-id="${arrival.id}"]`);
    if (!map || !node) return null;
    const won = arrival.verdict !== "fail";
    const current = feed.querySelector(".mission-node--current");
    const rides = arrival.firstFinish && current && current !== node;
    const starNodes = Array.from(node.querySelectorAll(".mission-star"));
    const gained = (arrival.newSlots || []).map((i) => starNodes[i]).filter(Boolean);

    map.classList.add("mission-map--spot");
    node.classList.add("mission-node--arriving");
    if (won) gained.forEach((star) => star.classList.remove("mission-star--lit"));
    if (rides) current.classList.add("mission-node--await");

    async function run() {
      await frame();
      centerOn(node);
      const button = node.querySelector(".mission-node-btn");
      if (won) {
        await play(button, "mission-btn--arrive");
        const stamp = node.querySelector(".mission-node-done");
        if (stamp) stamp.classList.add("mission-node-done--stamp");
        for (const star of gained) {
          star.classList.add("mission-star--lit", "mission-star--new");
          await play(star, "mission-star--hit");
          window.rewardBurst.play({ origin: star });
        }
        const label = arrival.earned > 0 ? fill(t("mission.arrive_points"), { n: arrival.earned }) : undefined;
        window.rewardBurst.play({ origin: button, label });
      } else {
        await play(button, "mission-btn--try");
        window.toastModule.showToast({ message: t("mission.arrive_retry"), icon: "info" });
      }
      if (rides) {
        await waitForRoads(map);
        if (!window.motion.prefersReducedMotion()) await travel(map, node, current);
        current.classList.remove("mission-node--await");
        centerOn(current);
      }
      map.classList.remove("mission-map--spot");
      node.classList.remove("mission-node--arriving");
    }
    return { run };
  }

  window.missionSections.prepareArrival = prepareArrival;
})();

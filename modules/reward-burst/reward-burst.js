// Classic script (not a module) — attaches its API to `window`.
//
// Dopamine-hit celebration for a rewarding action (accepting a crew member, …):
// a flash + expanding shockwave rings + a burst of stars/confetti with gravity,
// and a "+1" badge that pops and floats up. Drawn on one canvas over the iPhone
// frame (pointer-events none), driven by requestAnimationFrame, removes itself
// when done. Colors are read from the --chart-* tokens, so both themes work.
// Under prefers-reduced-motion only the badge fades in (no particles).
//
// Usage:
//   <link rel="stylesheet" href="../../modules/reward-burst/reward-burst.css" />
//   <script src="../../modules/reward-burst/reward-burst.js"></script>
//   window.rewardBurst.play({ origin: buttonEl, label: '+1 member' }); // label optional

window.rewardBurst = (function () {
  const PARTICLES = 70;
  const DURATION = 1500; // ms, particle life
  const GRAVITY = 900; // px/s²
  const TOKENS = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-6", "--chart-7", "--chart-8"];

  function palette() {
    const cs = getComputedStyle(document.documentElement);
    return TOKENS.map((name) => cs.getPropertyValue(name).trim()).filter(Boolean);
  }

  function star(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 ? r * 0.4 : r;
      const a = (Math.PI / 4) * i;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
  }

  function makeParticles(colors) {
    return Array.from({ length: PARTICLES }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 220 + Math.random() * 380;
      return {
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 160,
        x: 0,
        y: 0,
        size: 3 + Math.random() * 6,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 14,
        color: colors[i % colors.length],
        shape: i % 3, // 0 star, 1 diamond, 2 dot
        life: 0.7 + Math.random() * 0.8,
      };
    });
  }

  function play({ origin, label } = {}) {
    const frame = document.querySelector(".iphone-frame");
    const host = frame || document.body;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const layer = document.createElement("div");
    layer.className = "reward-burst";
    if (frame) layer.classList.add("reward-burst--framed");
    host.appendChild(layer);

    // Origin in layer coordinates (the frame may be scaled).
    const hostRect = layer.getBoundingClientRect();
    const scale = hostRect.width / layer.offsetWidth || 1;
    const o = origin ? origin.getBoundingClientRect() : hostRect;
    const ox = (o.left + o.width / 2 - hostRect.left) / scale;
    const oy = (o.top + o.height / 2 - hostRect.top) / scale;

    if (label) {
      const badge = document.createElement("div");
      badge.className = "reward-burst-badge";
      badge.textContent = label;
      badge.style.setProperty("--burst-x", ox + "px");
      badge.style.setProperty("--burst-y", oy + "px");
      badge.addEventListener("animationend", () => badge.remove());
      layer.appendChild(badge);
    }

    if (reduced) {
      layer.addEventListener("animationend", () => layer.remove(), { once: true });
      layer.classList.add("reward-burst--static");
      return;
    }

    const canvas = document.createElement("canvas");
    const dpr = window.devicePixelRatio || 1;
    const w = layer.offsetWidth;
    const h = layer.offsetHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.className = "reward-burst-canvas";
    layer.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const colors = palette();
    const gold = colors[2] || "#fff";
    const blue = colors[0] || "#fff";
    const particles = makeParticles(colors);
    particles.forEach((p) => {
      p.x = ox;
      p.y = oy;
    });
    const start = performance.now();
    let last = start;

    function frameTick(now) {
      const t = now - start;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);

      // Flash: a soft gold glow that flares and fades in ~350 ms.
      if (t < 350) {
        const k = 1 - t / 350;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 90 + 160 * (1 - k));
        g.addColorStop(0, gold);
        g.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.55 * k;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // Two shockwave rings, the second slightly late.
      [0, 120].forEach((delay, i) => {
        const k = (t - delay) / 650;
        if (k < 0 || k > 1) return;
        ctx.globalAlpha = (1 - k) * 0.9;
        ctx.strokeStyle = i ? blue : gold;
        ctx.lineWidth = 5 * (1 - k) + 1;
        ctx.beginPath();
        ctx.arc(ox, oy, 12 + 190 * (1 - Math.pow(1 - k, 3)), 0, Math.PI * 2);
        ctx.stroke();
      });

      // Particles.
      let alive = false;
      particles.forEach((p) => {
        const age = t / DURATION / p.life;
        if (age >= 1) return;
        alive = true;
        p.vy += GRAVITY * dt;
        p.vx *= 1 - 1.2 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        ctx.globalAlpha = Math.min(1, (1 - age) * 2);
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.shape === 0) star(ctx, p.size * 1.5);
        else if (p.shape === 1) ctx.fillRect(-p.size / 2, -p.size, p.size, p.size * 2);
        else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
      ctx.globalAlpha = 1;

      if (alive || t < 700) requestAnimationFrame(frameTick);
      else canvas.remove();
    }
    requestAnimationFrame(frameTick);

    // The layer goes away once nothing is left to see (badge animation is the last).
    layer.addEventListener("animationend", () => {
      if (!layer.querySelector(".reward-burst-badge")) layer.remove();
    });
    if (!label) layer.classList.add("reward-burst--auto");
  }

  return { play };
})();

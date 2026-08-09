/* =========================================================
   background.js — starfield that reacts to the cursor
   - twinkling stars drifting slowly
   - nearby stars get pulled toward the pointer + linked with lines
   - a trail of small sparkle stars follows the cursor
   - the moon drifts gently with pointer parallax
   ========================================================= */
(function () {
  const canvas = document.getElementById("particles");
  if (!canvas) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  const ctx = canvas.getContext("2d");
  const moon = document.getElementById("moon");

  let width = 0;
  let height = 0;
  let stars = [];
  let sparkles = [];
  let raf = null;

  const COLORS = ["190,215,255", "139,92,246", "34,211,238", "255,255,255"];
  const PULL_RADIUS = 190;

  const pointer = { x: -9999, y: -9999, active: false };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Star count scales with screen size (keeps mobile fast)
    const count = Math.round(Math.min(130, (width * height) / 14000));
    stars = Array.from({ length: count }, () => makeStar());
  }

  function makeStar() {
    const x = Math.random() * width;
    const y = Math.random() * height;
    return {
      x,
      y,
      hx: x, // home position — stars spring back to it
      hy: y,
      r: Math.random() * 1.5 + 0.4,
      vx: (Math.random() - 0.5) * 0.14,
      vy: (Math.random() - 0.5) * 0.14,
      a: Math.random() * 0.45 + 0.25,
      tw: Math.random() * Math.PI * 2, // twinkle phase
      tws: Math.random() * 0.02 + 0.006,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    };
  }

  /* ---------- Sparkle trail ---------- */
  function spawnSparkle(x, y) {
    sparkles.push({
      x: x + (Math.random() - 0.5) * 16,
      y: y + (Math.random() - 0.5) * 16,
      r: Math.random() * 1.6 + 0.7,
      vx: (Math.random() - 0.5) * 0.7,
      vy: (Math.random() - 0.5) * 0.7 + 0.2,
      life: 1,
      decay: Math.random() * 0.018 + 0.012,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    });
    if (sparkles.length > 90) sparkles.shift();
  }

  function drawStarShape(x, y, r, alpha, color) {
    ctx.fillStyle = "rgba(" + color + "," + alpha + ")";
    // core dot
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // four-point glint for the brighter ones
    if (r > 1.1) {
      const s = r * 3.2;
      ctx.globalAlpha = alpha * 0.5;
      ctx.beginPath();
      ctx.moveTo(x - s, y);
      ctx.lineTo(x, y - r * 0.5);
      ctx.lineTo(x + s, y);
      ctx.lineTo(x, y + r * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y - s);
      ctx.lineTo(x + r * 0.5, y);
      ctx.lineTo(x, y + s);
      ctx.lineTo(x - r * 0.5, y);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (const p of stars) {
      // drift + slow return to home so the field never collapses
      p.hx += p.vx;
      p.hy += p.vy;
      if (p.hx < 0) p.hx = width;
      if (p.hx > width) p.hx = 0;
      if (p.hy < 0) p.hy = height;
      if (p.hy > height) p.hy = 0;

      let tx = p.hx;
      let ty = p.hy;

      if (pointer.active) {
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < PULL_RADIUS) {
          const force = (1 - dist / PULL_RADIUS) * 0.55;
          tx = p.x + dx * force;
          ty = p.y + dy * force;

          // link line toward the cursor
          ctx.strokeStyle =
            "rgba(160,200,255," + ((1 - dist / PULL_RADIUS) * 0.28).toFixed(3) + ")";
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      p.x += (tx - p.x) * 0.08;
      p.y += (ty - p.y) * 0.08;

      p.tw += p.tws;
      const alpha = p.a * (0.6 + 0.4 * Math.sin(p.tw));
      drawStarShape(p.x, p.y, p.r, alpha, p.c);
    }

    // sparkle trail
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life -= s.decay;
      if (s.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }
      drawStarShape(s.x, s.y, s.r * s.life + 0.3, s.life * 0.9, s.c);
    }

    raf = requestAnimationFrame(draw);
  }

  function start() {
    if (raf === null) draw();
  }

  function stop() {
    if (raf !== null) {
      cancelAnimationFrame(raf);
      raf = null;
    }
  }

  /* ---------- Pointer wiring ---------- */
  let lastSpawn = 0;
  window.addEventListener(
    "mousemove",
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;

      const now = performance.now();
      if (now - lastSpawn > 28) {
        spawnSparkle(e.clientX, e.clientY);
        lastSpawn = now;
      }

      if (moon) {
        const mx = (e.clientX / window.innerWidth - 0.5) * -18;
        const my = (e.clientY / window.innerHeight - 0.5) * -12;
        moon.style.setProperty("--moon-x", mx.toFixed(2) + "px");
        moon.style.setProperty("--moon-y", my.toFixed(2) + "px");
      }
    },
    { passive: true }
  );

  window.addEventListener("mouseleave", () => {
    pointer.active = false;
  });

  /* ---------- Moon drifts with page scroll ---------- */
  if (moon) {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const max = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const p = Math.min(1, window.scrollY / max);
        moon.style.setProperty("--moon-sy", (p * 62).toFixed(2) + "vh");
        moon.style.setProperty("--moon-sx", (p * -14).toFixed(2) + "vw");
        moon.style.setProperty("--moon-scale", (1 - p * 0.25).toFixed(3));
        moon.style.opacity = (0.8 - p * 0.35).toFixed(3);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  resize();
  start();

  window.addEventListener("resize", resize);
  // Pause when the tab is hidden to save battery
  document.addEventListener("visibilitychange", () =>
    document.hidden ? stop() : start()
  );
})();

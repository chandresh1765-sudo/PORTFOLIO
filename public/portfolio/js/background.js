/* =========================================================
   background.js — lightweight particle field on canvas
   ========================================================= */
(function () {
  const canvas = document.getElementById("particles");
  if (!canvas) return;

  // Respect users who prefer less motion
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let particles = [];
  let raf = null;

  const COLORS = ["59,130,246", "139,92,246", "34,211,238"];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Particle count scales with screen size (keeps mobile fast)
    const count = Math.round(Math.min(90, (width * height) / 20000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      a: Math.random() * 0.5 + 0.15,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;

      // Wrap around the edges
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + p.c + "," + p.a + ")";
      ctx.fill();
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

  resize();
  start();

  window.addEventListener("resize", resize);
  // Pause when the tab is hidden to save battery
  document.addEventListener("visibilitychange", () =>
    document.hidden ? stop() : start()
  );
})();

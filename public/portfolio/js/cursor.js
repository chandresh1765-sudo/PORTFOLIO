/* =========================================================
   cursor.js — mouse glow, magnetic buttons, card tilt/spotlight
   Skipped entirely on touch devices and reduced-motion users.
   ========================================================= */
(function () {
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!finePointer || reduced) return;

  /* ---------- 1. Lagged cursor glow ---------- */
  const glow = document.getElementById("cursorGlow");
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let glowX = mouseX;
  let glowY = mouseY;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (glow) glow.classList.add("is-active");
  });

  function animateGlow() {
    // Linear interpolation gives the glow a soft trailing feel
    glowX += (mouseX - glowX) * 0.12;
    glowY += (mouseY - glowY) * 0.12;
    if (glow) glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
    requestAnimationFrame(animateGlow);
  }
  animateGlow();

  /* ---------- 2. Magnetic buttons ---------- */
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.transform = `translate(${dx * 7}px, ${dy * 5 - 2}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });

  /* ---------- 3. Card spotlight + subtle 3D tilt ---------- */
  document.querySelectorAll(".card").forEach((card) => {
    const canTilt = card.classList.contains("tilt");

    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 100;
      const py = ((e.clientY - r.top) / r.height) * 100;

      // Feeds the ::before spotlight gradient
      card.style.setProperty("--mx", px + "%");
      card.style.setProperty("--my", py + "%");

      if (canTilt) {
        const rx = (py / 100 - 0.5) * -6;
        const ry = (px / 100 - 0.5) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      if (canTilt) card.style.transform = "";
    });
  });
})();

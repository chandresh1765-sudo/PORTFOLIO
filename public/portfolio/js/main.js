/* =========================================================
   main.js — nav behaviour, scroll progress, active links,
   mobile menu, placeholder links, footer year
   ========================================================= */
(function () {
  const nav = document.getElementById("nav");
  const progress = document.getElementById("scrollProgress");
  const toggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const navLinks = Array.from(document.querySelectorAll("#navLinks a"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  /* ---------- Scroll: nav state + progress bar ---------- */
  function onScroll() {
    const y = window.scrollY;
    if (nav) nav.classList.toggle("is-scrolled", y > 24);

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    }
  }

  // rAF throttle keeps scrolling buttery
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        onScroll();
        ticking = false;
      });
    },
    { passive: true }
  );
  onScroll();

  /* ---------- Active link highlighting ---------- */
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) =>
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === "#" + entry.target.id
            )
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    if (!toggle || !mobileMenu) return;
    toggle.classList.toggle("is-open", open);
    mobileMenu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (toggle) {
    toggle.addEventListener("click", () =>
      setMenu(!mobileMenu.classList.contains("is-open"))
    );
  }
  if (mobileMenu) {
    mobileMenu.querySelectorAll("a").forEach((link) =>
      link.addEventListener("click", () => setMenu(false))
    );
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- Placeholder links (GitHub / demos) ---------- */
  const toastEl = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  document.querySelectorAll("[data-placeholder]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (el.getAttribute("href") !== "#") return; // real URL added later
      e.preventDefault();
      if (!toastEl) return;
      if (toastText) toastText.textContent = "Link coming soon — add your URL here.";
      toastEl.classList.add("is-visible");
      setTimeout(() => toastEl.classList.remove("is-visible"), 2600);
    });
  });

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();

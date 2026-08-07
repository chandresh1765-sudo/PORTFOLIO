/* =========================================================
   reveal.js — scroll-triggered section reveals
   ========================================================= */
(function () {
  const items = document.querySelectorAll(".reveal, .timeline, .skill");
  if (!items.length) return;

  // No IntersectionObserver? Show everything immediately.
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target); // reveal once, then stop watching
        }
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.15 }
  );

  items.forEach((el) => observer.observe(el));
})();

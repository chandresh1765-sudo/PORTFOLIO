/* =========================================================
   loader.js — preloader progress + reveal
   ========================================================= */
(function () {
  const preloader = document.getElementById("preloader");
  const bar = document.getElementById("loaderBar");
  if (!preloader || !bar) return;

  let progress = 0;

  // Fake-but-smooth progress so the bar always feels alive
  const tick = setInterval(() => {
    progress = Math.min(progress + Math.random() * 18, 92);
    bar.style.width = progress + "%";
  }, 180);

  function finish() {
    clearInterval(tick);
    bar.style.width = "100%";

    setTimeout(() => {
      preloader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      // Triggers the staggered hero entrance
      document.body.classList.add("is-ready");
    }, 420);
  }

  if (document.readyState === "complete") {
    setTimeout(finish, 500);
  } else {
    window.addEventListener("load", () => setTimeout(finish, 500));
  }

  // Safety net: never trap the visitor behind the loader
  setTimeout(finish, 4000);
})();

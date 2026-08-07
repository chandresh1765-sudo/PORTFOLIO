/* =========================================================
   form.js — contact form validation + toast feedback
   ========================================================= */
(function () {
  const form = document.getElementById("contactForm");
  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  if (!form) return;

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function showToast(message) {
    if (!toast) return;
    if (toastText) toastText.textContent = message;
    toast.classList.add("is-visible");
    setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }

  function setError(input, message) {
    const field = input.closest(".field");
    const slot = form.querySelector('[data-error-for="' + input.id + '"]');
    if (field) field.classList.toggle("has-error", Boolean(message));
    if (slot) slot.textContent = message || "";
    return !message;
  }

  function validate(input) {
    const value = input.value.trim();

    if (!value) return setError(input, "This field is required.");
    if (input.id === "name" && value.length < 2)
      return setError(input, "Please enter your full name.");
    if (input.id === "email" && !EMAIL_RE.test(value))
      return setError(input, "Enter a valid email address.");
    if (input.id === "message" && value.length < 10)
      return setError(input, "Tell me a little more (10+ characters).");

    return setError(input, "");
  }

  const inputs = Array.from(form.querySelectorAll("input, textarea"));

  // Validate on blur, clear the error as soon as the user fixes it
  inputs.forEach((input) => {
    input.addEventListener("blur", () => validate(input));
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("has-error")) validate(input);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const allValid = inputs.map(validate).every(Boolean);
    if (!allValid) {
      showToast("Please fix the highlighted fields");
      const firstBad = form.querySelector(".field.has-error input, .field.has-error textarea");
      if (firstBad) firstBad.focus();
      return;
    }

    // No backend yet — this is where you'd POST to an email service.
    showToast("Thanks! Your message is ready to send.");
    form.reset();
    inputs.forEach((input) => setError(input, ""));
  });
})();

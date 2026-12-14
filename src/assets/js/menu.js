/* Phone menu. Kept apart from motion.js so it also works with reduced motion
   or if the animation libraries fail to load. */
(() => {
  const header = document.querySelector(".site-header");
  const toggle = header.querySelector(".site-header__toggle");

  const setOpen = (open) => {
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open);
  };

  toggle.addEventListener("click", () => setOpen(!header.classList.contains("is-open")));

  /* Close after choosing a link, or on a tap anywhere outside the header */
  document.addEventListener("click", (event) => {
    if (event.target.closest(".site-nav a") || !header.contains(event.target)) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !header.classList.contains("is-open")) return;
    setOpen(false);
    toggle.focus();
  });

  /* Don't stay open after rotating or widening past the phone layout */
  matchMedia("(min-width: 768px)").addEventListener("change", () => setOpen(false));

  document.documentElement.classList.add("has-menu");
})();

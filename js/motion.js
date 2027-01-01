// Fa comparire gli elementi mentre si scorre la pagina.
// Senza JS, o con "riduci movimento" attivo, tutto resta visibile e fermo.
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.documentElement.classList.add("js-motion");

  const SELECTOR =
    ".reveal, .reveal-group > *, .course-card, .semester-title, .faq-group, .tt-panel, .course-section, .module-card, .deadline";

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  function watch(root) {
    root.querySelectorAll(SELECTOR).forEach((el) => {
      if (el.dataset.reveal) return;
      el.dataset.reveal = "1";
      // ritardo a cascata tra fratelli dello stesso gruppo
      const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
      const index = Math.max(0, siblings.indexOf(el));
      el.style.setProperty("--reveal-delay", `${Math.min(index, 6) * 70}ms`);
      el.classList.add("reveal-item");
      // già nello schermo: compare subito (al frame dopo, così parte la transizione)
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-visible")));
      } else {
        observer.observe(el);
      }
    });
  }

  function start() {
    watch(document);
    // corsi e FAQ sono generati via JS: osserva anche ciò che arriva dopo
    new MutationObserver(() => watch(document)).observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();

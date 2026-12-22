(function () {
  const listEl = document.getElementById("faq-list");
  const searchEl = document.getElementById("faq-search");
  const config = window.FAQ_CONFIG || {};
  const defaultCategory = config.defaultCategory || "Misc / Default";
  const groups = config.categories || [];

  function draw() {
    const q = (searchEl.value || "").trim().toLowerCase();
    const html = groups
      .map((g) => {
        const category = g.category || defaultCategory;
        const items = (g.items || []).filter((it) => {
          if (!q) return true;
          return `${category} ${it.q} ${it.a}`.toLowerCase().includes(q);
        });
        if (!items.length) return "";
        const itemsHtml = items
          .map(
            (it) => `
            <details class="faq-item">
              <summary>${it.q}</summary>
              <p>${it.a}</p>
            </details>`
          )
          .join("");
        return `<section class="faq-group"><h2>${category}</h2>${itemsHtml}</section>`;
      })
      .filter(Boolean)
      .join("");

    listEl.innerHTML = html || `<p class="tbd">Nessuna FAQ trovata.</p>`;
  }

  searchEl.addEventListener("input", draw);
  draw();
})();

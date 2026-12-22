(function () {
  const listEl = document.getElementById("faq-list");
  const searchEl = document.getElementById("faq-search");
  const groups = window.FAQ_CONFIG || [];

  function draw() {
    const q = (searchEl.value || "").trim().toLowerCase();
    const html = groups
      .map((g) => {
        const items = (g.items || []).filter((it) => {
          if (!q) return true;
          return `${g.category} ${it.q} ${it.a}`.toLowerCase().includes(q);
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
        return `<section class="faq-group"><h2>${g.category}</h2>${itemsHtml}</section>`;
      })
      .filter(Boolean)
      .join("");

    listEl.innerHTML = html || `<p class="tbd">Nessuna FAQ trovata.</p>`;
  }

  searchEl.addEventListener("input", draw);
  draw();
})();

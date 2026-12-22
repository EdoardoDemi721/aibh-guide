(function () {
  const listEl = document.getElementById("faq-list");
  const searchEl = document.getElementById("faq-search");
  const config = window.FAQ_CONFIG || {};
  const defaultCategory = config.defaultCategory || "Misc / Default";
  const groups = config.categories || [];

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function draw() {
    const q = (searchEl.value || "").trim().toLowerCase();
    const groupedItems = new Map();
    groups.forEach((group) => {
      const category = group.category || defaultCategory;
      if (!groupedItems.has(category)) groupedItems.set(category, []);
      groupedItems.get(category).push(...(group.items || []));
    });

    const html = Array.from(groupedItems, ([category, items]) => {
      const filteredItems = items.filter((it) => {
        if (!q) return true;
        return `${category} ${it.q} ${it.a}`.toLowerCase().includes(q);
      });
      if (!filteredItems.length) return "";
      const itemsHtml = filteredItems
        .map(
          (it) => `
            <details class="faq-item">
              <summary>${escapeHtml(it.q)}</summary>
              <p>${it.a}</p>
            </details>`
        )
        .join("");
      return `<section class="faq-group"><h2>${escapeHtml(category)}</h2>${itemsHtml}</section>`;
    })
      .filter(Boolean)
      .join("");

    listEl.innerHTML = html || `<p class="tbd">Nessuna FAQ trovata.</p>`;
  }

  searchEl.addEventListener("input", draw);
  draw();
})();

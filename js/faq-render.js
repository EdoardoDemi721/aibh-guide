(function () {
  const listEl = document.getElementById("faq-list");
  const searchEl = document.getElementById("faq-search");
  const config = window.FAQ_CONFIG || {};
  const defaultCategory = config.defaultCategory || "Misc / Default";
  const groups = config.categories || [];
  // FAQ dei singoli corsi (data/courses/*.js → campo faq), aggiunte dopo il caricamento
  let courseGroups = [];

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
    const links = new Map();
    groups.concat(courseGroups).forEach((group) => {
      const category = group.category || defaultCategory;
      if (!groupedItems.has(category)) groupedItems.set(category, []);
      groupedItems.get(category).push(...(group.items || []));
      if (group.href) links.set(category, group.href);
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
      const title = links.has(category)
        ? `<a href="${escapeHtml(links.get(category))}">${escapeHtml(category)}</a>`
        : escapeHtml(category);
      return `<section class="faq-group"><h2>${title}</h2>${itemsHtml}</section>`;
    })
      .filter(Boolean)
      .join("");

    listEl.innerHTML = html || `<p class="tbd">Nessuna FAQ trovata.</p>`;
  }

  searchEl.addEventListener("input", draw);
  draw();

  if (window.AIBH && window.AIBH.loadCourses) {
    window.AIBH.loadCourses().then((courses) => {
      courseGroups = courses
        .filter((c) => c.faq.length)
        .map((c) => ({ category: c.title, href: `course.html?id=${c.id}#questions`, items: c.faq }));
      if (courseGroups.length) draw();
    });
  }
})();

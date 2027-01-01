// Pagina Courses: indice leggero con ricerca e filtri. Il dettaglio è in course.html.
(function () {
  const AIBH = window.AIBH;
  const listEl = document.getElementById("course-list");
  const searchEl = document.getElementById("course-search");
  const chipsEl = document.getElementById("filter-chips");
  const esc = AIBH.escapeHtml;

  let courses = [];
  let activeFilter = "all";

  function buildChips() {
    const order = ["1st", "2nd", "year"];
    const semesters = [...new Set(courses.map((c) => c.semester).filter(Boolean))].sort(
      (a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99)
    );
    const areas = [...new Set(courses.map((c) => c.area).filter(Boolean))];
    const label = (s) => (s === "year" ? "Full year" : `${s} sem.`);
    const groups = [[["all", "All"]], semesters.map((s) => [s, label(s)]), areas.map((a) => [a, a.toUpperCase()])];
    const chip = ([key, text]) =>
      `<button class="chip ${key === activeFilter ? "active" : ""}" data-filter="${esc(key)}" type="button">${esc(text)}</button>`;
    chipsEl.innerHTML = groups
      .filter((g) => g.length)
      .map((g) => `<span class="chip-group">${g.map(chip).join("")}</span>`)
      .join("");
  }

  function facts(c) {
    const parts = [];
    if (c.modules.length) parts.push(`${c.modules.length} ${c.modules.length === 1 ? "module" : "modules"}`);
    const modes = [...new Set([c.exam && c.exam.mode, ...c.modules.map((m) => m.exam && m.exam.mode)].filter(Boolean))];
    if (modes.length) parts.push(modes.slice(0, 2).join(" · "));
    if (c.notes.length) parts.push(`${c.notes.length} ${c.notes.length === 1 ? "note" : "notes"}`);
    return parts.map((p) => `<span>${esc(p)}</span>`).join("");
  }

  function nextPill(c) {
    const next = AIBH.nextDeadline(c);
    if (!next) return "";
    const urgent = AIBH.daysUntil(next.date) <= 14;
    return `
      <span class="next-pill${urgent ? " is-soon" : ""}">
        <span class="next-label">Next</span>
        ${esc(next.title)} · ${esc(AIBH.formatDate(next.date, "short"))}
        <span class="next-rel">${esc(AIBH.relativeDay(next.date))}</span>
      </span>`;
  }

  function renderCard(c) {
    return `
      <a class="course-card course-link" href="course.html?id=${esc(c.id)}">
        <span class="course-main">
          <span class="course-title">${esc(c.title)}</span>
          <span class="course-code">${esc(c.code)}</span>
          ${c.summary ? `<span class="course-summary">${esc(c.summary)}</span>` : ""}
          <span class="course-facts">${facts(c)}</span>
          ${nextPill(c)}
        </span>
        <span class="course-side">
          <span class="badges">${AIBH.areaBadge(c.area)}</span>
          <span class="course-arrow" aria-hidden="true">→</span>
        </span>
      </a>`;
  }

  function matches(c, q) {
    if (!q) return true;
    const haystack = [
      c.code,
      c.title,
      c.summary,
      ...AIBH.allTeachers(c),
      ...c.modules.map((m) => `${m.code} ${m.title}`),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  }

  function draw() {
    const q = (searchEl.value || "").trim().toLowerCase();
    const filtered = courses.filter(
      (c) => (activeFilter === "all" || c.semester === activeFilter || c.area === activeFilter) && matches(c, q)
    );
    if (!filtered.length) {
      listEl.innerHTML = `<p class="empty-state">No course found.</p>`;
      return;
    }
    const order = ["1st", "2nd", "year", ""];
    const semesters = [...new Set(filtered.map((c) => c.semester || ""))].sort(
      (a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99)
    );
    listEl.innerHTML = semesters
      .map((s) => {
        const cards = filtered.filter((c) => (c.semester || "") === s).map(renderCard).join("");
        return `<h2 class="semester-title">${esc(AIBH.semesterLabel(s) || "Other")}</h2>${cards}`;
      })
      .join("");
  }

  chipsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    chipsEl.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
    draw();
  });
  searchEl.addEventListener("input", draw);

  listEl.innerHTML = `<p class="empty-state">Loading courses…</p>`;
  AIBH.loadCourses().then((list) => {
    courses = list;
    buildChips();
    draw();
  });
})();

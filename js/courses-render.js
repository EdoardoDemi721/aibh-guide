(function () {
  const listEl = document.getElementById("course-list");
  const searchEl = document.getElementById("course-search");
  const chipsEl = document.getElementById("filter-chips");
  const courses = window.COURSES_CONFIG || [];

  let activeFilter = "all";

  const badge = (cls, text) => `<span class="badge b-${cls}">${text}</span>`;

  function buildChips() {
    const semesters = [...new Set(courses.map((c) => c.semester).filter(Boolean))];
    const departments = [...new Set(courses.map((c) => c.department).filter(Boolean))];
    const items = [["all", "All"], ...semesters.map((s) => [s, s]), ...departments.map((d) => [d, d.toUpperCase()])];
    chipsEl.innerHTML = items
      .map(
        ([key, label]) =>
          `<button class="chip ${key === activeFilter ? "active" : ""}" data-filter="${key}" type="button">${label}</button>`
      )
      .join("");
  }

  function renderLinks(links) {
    if (!links || !links.length) return "";
    return `<div>${links
      .map((l) => `<a href="${l.url}" target="_blank" rel="noopener">🔗 ${l.label}</a>`)
      .join("<br>")}</div>`;
  }

  function renderPasswords(passwords) {
    if (!passwords || !passwords.length) return "";
    const rows = passwords
      .map(
        (p) => `
        <div class="copy-row">
          <span>${p.label}:</span>
          <code>${p.value}</code>
          <button class="btn-ghost" type="button" data-copy="${p.value}">Copia</button>
        </div>`
      )
      .join("");
    return `<div><small class="tbd">Guest access password</small><div class="pw-list">${rows}</div></div>`;
  }

  function renderMeta(item) {
    const fields = [
      ["Exam mode", item.examMode],
      ["Period", item.period],
    ].filter(([, value]) => value);
    if (!fields.length) return "";

    return `
      <div class="meta-grid">
        ${fields
          .map(
            ([label, value]) =>
              `<div class="meta-box"><small>${label}</small>${value}</div>`
          )
          .join("")}
      </div>`;
  }

  function renderCourse(c) {
    const head = `
      <summary>
        <span class="course-title">${c.title} [${c.code}]</span>
        <span class="badges">
          ${c.semester ? badge(c.semester, c.semester) : ""}
          ${c.department ? badge(c.department, c.department) : ""}
        </span>
      </summary>`;

    if (c.modules && c.modules.length) {
      const modsHtml = c.modules
        .map(
          (m) => `
          <details class="module-item">
            <summary>
              <span>${m.title} (${m.code})</span>
              ${m.semester ? badge(m.semester, m.semester) : ""}
            </summary>
            <div class="module-body">
              ${renderMeta(m)}
              ${renderLinks(m.links)}
              ${renderPasswords(m.guestPasswords)}
            </div>
          </details>`
        )
        .join("");

      return `
        <details class="course-card">
          ${head}
          <div class="course-body">
            ${c.finalGrade ? `<div class="meta-box"><small>Final grade</small>${c.finalGrade}</div>` : ""}
            ${modsHtml}
          </div>
        </details>`;
    }

    return `
      <details class="course-card">
        ${head}
        <div class="course-body">
          ${renderMeta(c)}
          ${renderLinks(c.links)}
          ${renderPasswords(c.guestPasswords)}
        </div>
      </details>`;
  }

  function draw() {
    const q = (searchEl.value || "").trim().toLowerCase();
    const filtered = courses.filter((c) => {
      const matchFilter =
        activeFilter === "all" ||
        c.semester === activeFilter ||
        c.department === activeFilter;
      const haystack = [
        c.code,
        c.title,
        ...(c.modules || []).map((m) => `${m.code} ${m.title}`),
      ]
        .join(" ")
        .toLowerCase();
      return matchFilter && (!q || haystack.includes(q));
    });

    listEl.innerHTML = filtered.length
      ? filtered.map(renderCourse).join("")
      : `<p class="tbd">Nessun corso trovato.</p>`;
  }

  chipsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    chipsEl.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    draw();
  });

  listEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    navigator.clipboard?.writeText(btn.dataset.copy).then(() => {
      const old = btn.textContent;
      btn.textContent = "Copiato!";
      setTimeout(() => (btn.textContent = old), 1200);
    });
  });

  searchEl.addEventListener("input", draw);
  buildChips();
  draw();
})();

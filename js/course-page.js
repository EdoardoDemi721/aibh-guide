// Pagina del singolo corso: course.html?id=<codice>.
// Costruisce tutte le sezioni dai dati in data/courses/<codice>.js.
(function () {
  const AIBH = window.AIBH;
  const esc = AIBH.escapeHtml;
  const root = document.getElementById("course-root");
  const site = window.AIBH_SITE || {};

  const SECTIONS = [
    ["overview", "Overview"],
    ["exam", "Exam"],
    ["modules", "Modules"],
    ["notes", "From the professors"],
    ["deadlines", "Deadlines"],
    ["questions", "Questions"],
  ];

  const TYPE_LABELS = { exam: "Exam", booking: "Booking", deadline: "Deadline", other: "Info" };

  function suggestUrl(course, what) {
    if (!site.repoUrl) return null;
    const params = new URLSearchParams({
      template: "course-info.yml",
      title: `[${course.code}] ${what || "Update"}`,
      course: course.code,
    });
    return `${site.repoUrl}/issues/new?${params}`;
  }

  function empty(course, text, what) {
    const url = suggestUrl(course, what);
    return `<div class="empty-state">${esc(text)}${
      url ? ` <a href="${esc(url)}" target="_blank" rel="noopener">Know something? Suggest it ↗</a>` : ""
    }</div>`;
  }

  function section(id, title, body, extra) {
    return `
      <section class="course-section" id="${id}" aria-labelledby="${id}-title">
        <div class="course-section-head">
          <h2 id="${id}-title">${esc(title)}</h2>
          ${extra || ""}
        </div>
        ${body}
      </section>`;
  }

  function metaBox(label, value) {
    if (value == null || value === "" || (Array.isArray(value) && !value.length)) return "";
    // le liste (es. docenti) occupano tutta la riga
    const wide = Array.isArray(value);
    const content = wide ? value.map(esc).join(", ") : value;
    return `<div class="meta-box${wide ? " is-wide" : ""}"><small>${esc(label)}</small><span>${content}</span></div>`;
  }

  function moduleTag(item) {
    return item.module
      ? `<a class="tag" href="#module-${esc(item.module.toLowerCase())}" title="${esc(item.moduleTitle || "")}">${esc(item.module)}</a>`
      : "";
  }

  // ---------- sezioni ----------
  function overview(c) {
    const teachers = AIBH.allTeachers(c);
    const grid = [
      metaBox("Code", esc(c.code)),
      metaBox("Year", c.year ? esc(`${c.year}°`) : ""),
      metaBox("Semester", esc(AIBH.semesterLabel(c.semester))),
      metaBox("CFU", c.cfu ? esc(c.cfu) : ""),
      metaBox("Modules", c.modules.length ? esc(c.modules.length) : ""),
      metaBox("Teachers", teachers),
    ].join("");
    const moodle = c.links.length || c.guestPasswords.length
      ? `<div class="course-access">${AIBH.linksHtml(c.links)}${AIBH.passwordsHtml(c.guestPasswords)}</div>`
      : c.modules.some((m) => m.links.length)
        ? `<p class="muted">Moodle links are listed for each module <a href="#modules">below</a>.</p>`
        : "";
    return section("overview", "Overview", `${c.summary ? `<p class="lead">${esc(c.summary)}</p>` : ""}<div class="meta-grid">${grid}</div>${moodle}`);
  }

  function exam(c) {
    const e = c.exam || {};
    const boxes = [
      metaBox("Format", e.mode ? esc(e.mode) : ""),
      metaBox("When", e.period ? esc(e.period) : ""),
      metaBox("Final grade", e.finalGrade ? esc(e.finalGrade) : ""),
      metaBox("Grade validity", e.validity ? esc(e.validity) : ""),
    ].join("");
    const rules = (e.rules || []).filter(Boolean);
    const withExam = c.modules.filter((m) => m.exam && (m.exam.mode || m.exam.period || m.exam.description));
    const table = withExam.length
      ? `
        <div class="table-wrap">
          <table class="exam-table">
            <thead><tr><th>Module</th><th>Format</th><th>When</th></tr></thead>
            <tbody>
              ${c.modules
                .map(
                  (m) => `
                <tr>
                  <td><a href="#module-${esc(m.code.toLowerCase())}">${esc(m.title)}</a><small>${esc(m.code)}</small></td>
                  <td>${m.exam && m.exam.mode ? esc(m.exam.mode) : '<span class="muted">—</span>'}</td>
                  <td>${m.exam && m.exam.period ? esc(m.exam.period) : '<span class="muted">—</span>'}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`
      : "";
    const hasAny = boxes || e.description || rules.length || table;
    const body = hasAny
      ? `
        ${boxes ? `<div class="meta-grid">${boxes}</div>` : ""}
        ${e.description ? `<p>${e.description}</p>` : ""}
        ${rules.length ? `<ul class="rule-list">${rules.map((r) => `<li>${r}</li>`).join("")}</ul>` : ""}
        ${table}`
      : empty(c, "No exam information yet.", "Exam information");
    return section("exam", "Exam", body);
  }

  function modules(c) {
    if (!c.modules.length) {
      return section("modules", "Modules", `<p class="muted">This course has no separate modules.</p>`);
    }
    const cards = c.modules
      .map((m) => {
        const noteCount = c.notes.filter((n) => n.module === m.code).length;
        const meta = [
          metaBox("Teachers", m.teachers),
          metaBox("Semester", m.semester ? esc(AIBH.semesterLabel(m.semester)) : ""),
          metaBox("Exam", m.exam && m.exam.mode ? esc(m.exam.mode) : ""),
          metaBox("When", m.exam && m.exam.period ? esc(m.exam.period) : ""),
        ].join("");
        return `
          <article class="module-card" id="module-${esc(m.code.toLowerCase())}">
            <header>
              <h3>${esc(m.title)}</h3>
              <span class="course-code">${esc(m.code)}</span>
            </header>
            ${meta ? `<div class="meta-grid">${meta}</div>` : ""}
            ${m.exam && m.exam.description ? `<p>${m.exam.description}</p>` : ""}
            ${AIBH.linksHtml(m.links)}
            ${AIBH.passwordsHtml(m.guestPasswords)}
            ${noteCount ? `<a class="tag" href="#notes">${noteCount} ${noteCount === 1 ? "note" : "notes"} from the professors</a>` : ""}
          </article>`;
      })
      .join("");
    return section("modules", "Modules", `<div class="module-grid">${cards}</div>`);
  }

  function notes(c) {
    const body = c.notes.length
      ? `<ol class="note-list">${c.notes
          .map(
            (n) => `
          <li class="note">
            <div class="note-meta">
              <time datetime="${esc(n.date)}">${esc(AIBH.formatDate(n.date))}</time>
              ${n.source ? `<span class="tag">${esc(n.source)}</span>` : ""}
              ${moduleTag(n)}
              ${n.author ? `<span class="muted">${esc(n.author)}</span>` : ""}
            </div>
            <div class="note-text">${n.text}</div>
          </li>`
          )
          .join("")}</ol>`
      : empty(c, "No notes from the professors yet.", "Note from a professor");
    return section("notes", "From the professors", body);
  }

  function deadlineRow(d, past) {
    const p = AIBH.dateParts(d.date);
    const rel = AIBH.relativeDay(d.date);
    return `
      <li class="deadline${past ? " is-past" : ""}${!past && AIBH.daysUntil(d.date) <= 7 ? " is-soon" : ""}">
        <time class="date-tile" datetime="${esc(d.date)}"><span>${esc(p.month)}</span><strong>${esc(p.day)}</strong><small>${esc(p.weekday)}</small></time>
        <div class="deadline-body">
          <div class="deadline-title">
            <span class="type type-${esc(d.type || "other")}">${esc(TYPE_LABELS[d.type] || TYPE_LABELS.other)}</span>
            <strong>${esc(d.title)}</strong>
          </div>
          <div class="deadline-meta">
            <span>${esc(rel)}${d.time ? ` · ${esc(d.time)}` : ""}</span>
            ${d.location ? `<span>${esc(d.location)}</span>` : ""}
            ${moduleTag(d)}
            ${d.link ? `<a href="${esc(d.link)}" target="_blank" rel="noopener">Details ↗</a>` : ""}
          </div>
          ${d.note ? `<p class="deadline-note">${d.note}</p>` : ""}
        </div>
      </li>`;
  }

  function deadlines(c) {
    const { upcoming, past } = AIBH.splitByTime(c.deadlines);
    const exportBtn = upcoming.length
      ? `<button class="btn-ghost btn-ics" type="button" data-ics>Add to calendar (.ics)</button>`
      : "";
    let body = "";
    if (upcoming.length) body += `<ol class="deadline-list">${upcoming.map((d) => deadlineRow(d, false)).join("")}</ol>`;
    else body += empty(c, past.length ? "No upcoming deadlines." : "No deadlines yet.", "Deadline");
    if (past.length) {
      body += `
        <details class="past-deadlines">
          <summary>Past deadlines (${past.length})</summary>
          <ol class="deadline-list">${past.map((d) => deadlineRow(d, true)).join("")}</ol>
        </details>`;
    }
    return section("deadlines", "Deadlines", body, exportBtn);
  }

  function questions(c) {
    const body = c.faq.length
      ? c.faq
          .map(
            (f) => `
          <details class="faq-item">
            <summary>${esc(f.q)}</summary>
            <p>${f.a}</p>
          </details>`
          )
          .join("")
      : empty(c, "No questions about this course yet.", "Question");
    return section("questions", "Questions", body);
  }

  // ---------- pagina ----------
  function header(c) {
    return `
      <section class="hero page-title course-header" data-breadcrumb="manual">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="index.html">Home</a><span aria-hidden="true">/</span>
          <a href="courses.html">Courses</a><span aria-hidden="true">/</span>
          <span>${esc(c.code)}</span>
        </nav>
        <h1>${esc(c.title)}</h1>
        <div class="course-header-meta">
          ${AIBH.areaBadge(c.area)}
          <span>${esc(c.code)}</span>
          ${c.semester ? `<span>${esc(AIBH.semesterLabel(c.semester))}</span>` : ""}
          ${c.year ? `<span>Year ${esc(c.year)}</span>` : ""}
        </div>
      </section>`;
  }

  function toc(c) {
    const counts = {
      notes: c.notes.length,
      deadlines: AIBH.splitByTime(c.deadlines).upcoming.length,
      questions: c.faq.length,
      modules: c.modules.length,
    };
    return `
      <nav class="course-toc" aria-label="On this page">
        <small>On this page</small>
        ${SECTIONS.map(
          ([id, label]) =>
            `<a href="#${id}" data-toc="${id}">${esc(label)}${counts[id] ? `<span class="count">${counts[id]}</span>` : ""}</a>`
        ).join("")}
      </nav>`;
  }

  function suggestBox(c) {
    const url = suggestUrl(c, "Update");
    if (!url) return "";
    return `
      <aside class="suggest-box">
        <div>
          <strong>Something missing or outdated?</strong>
          <p>Send an exam rule, a deadline or something a professor said. It takes a minute.</p>
        </div>
        <a class="btn btn-accent" href="${esc(url)}" target="_blank" rel="noopener">Suggest an update</a>
      </aside>`;
  }

  function notFound(id) {
    document.title = "Course not found — AIBH Guide";
    root.innerHTML = `
      <section class="hero page-title" data-breadcrumb="manual">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="courses.html">Courses</a></nav>
        <h1>Course not found</h1>
        <p>${id ? `There is no course with code “${esc(id)}”.` : "No course selected."} <a href="courses.html">See all courses</a>.</p>
      </section>`;
  }

  function watchToc() {
    const links = [...root.querySelectorAll("[data-toc]")];
    if (!links.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((l) => l.classList.toggle("active", l.dataset.toc === entry.target.id));
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    root.querySelectorAll(".course-section").forEach((s) => observer.observe(s));
  }

  function render(c) {
    document.title = `${c.title} — AIBH Guide`;
    root.innerHTML = `
      ${header(c)}
      <div class="course-layout" style="--area: var(--${esc(c.area || "accent")})">
        ${toc(c)}
        <div class="course-content">
          ${overview(c)}
          ${exam(c)}
          ${modules(c)}
          ${notes(c)}
          ${deadlines(c)}
          ${questions(c)}
          ${suggestBox(c)}
        </div>
      </div>`;
    AIBH.bindCopyButtons(root);
    const icsBtn = root.querySelector("[data-ics]");
    if (icsBtn) {
      icsBtn.addEventListener("click", () =>
        AIBH.downloadIcs(AIBH.splitByTime(c.deadlines).upcoming, `${c.id}-deadlines.ics`, `${c.title} (AIBH)`)
      );
    }
    watchToc();
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  const id = new URLSearchParams(location.search).get("id");
  root.innerHTML = `<p class="empty-state">Loading…</p>`;
  AIBH.loadCourses().then((courses) => {
    const course = AIBH.findCourse(courses, id);
    if (course) render(course);
    else notFound(id);
  });
})();

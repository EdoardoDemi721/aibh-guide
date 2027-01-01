// Libreria condivisa: carica i corsi da data/courses/, normalizza i dati,
// gestisce date e genera file calendario (.ics).
// Non contiene contenuti: tutto ciò che si vede sul sito arriva da data/.
(function (root) {
  const AIBH = root.AIBH || (root.AIBH = {});
  const COURSE_DIR = "data/courses/";
  const DAY_MS = 24 * 60 * 60 * 1000;

  // ---------- testo ----------
  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function stripHtml(value) {
    return String(value == null ? "" : value)
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
  }

  // ---------- date ----------
  // Le date nei config sono "AAAA-MM-GG" e vanno lette come giorno locale.
  function parseDate(iso) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!match) return null;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return date.getMonth() === Number(match[2]) - 1 ? date : null;
  }

  function startOfDay(now) {
    const d = now ? new Date(now) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function daysUntil(iso, now) {
    const date = parseDate(iso);
    if (!date) return null;
    return Math.round((date - startOfDay(now)) / DAY_MS);
  }

  function formatDate(iso, style) {
    const date = parseDate(iso);
    if (!date) return String(iso || "");
    const options =
      style === "long"
        ? { weekday: "long", day: "numeric", month: "long", year: "numeric" }
        : style === "short"
          ? { day: "numeric", month: "short" }
          : { weekday: "short", day: "numeric", month: "short", year: "numeric" };
    return date.toLocaleDateString("en-GB", options);
  }

  function relativeDay(iso, now) {
    const n = daysUntil(iso, now);
    if (n === null) return "";
    if (n === 0) return "today";
    if (n === 1) return "tomorrow";
    if (n === -1) return "yesterday";
    if (n > 1) return n < 60 ? `in ${n} days` : `in ${Math.round(n / 30)} months`;
    return -n < 60 ? `${-n} days ago` : `${Math.round(-n / 30)} months ago`;
  }

  function dateParts(iso) {
    const date = parseDate(iso);
    if (!date) return { day: "?", month: "", weekday: "" };
    return {
      day: String(date.getDate()),
      month: date.toLocaleDateString("en-GB", { month: "short" }),
      weekday: date.toLocaleDateString("en-GB", { weekday: "short" }),
    };
  }

  // ---------- normalizzazione ----------
  // Accetta anche i vecchi campi (examMode, period, finalGrade) per compatibilità.
  function normalizeExam(raw) {
    if (raw.exam) return raw.exam;
    if (raw.examMode || raw.period || raw.finalGrade) {
      return { mode: raw.examMode || null, period: raw.period || null, finalGrade: raw.finalGrade || null };
    }
    return null;
  }

  function byDateAsc(a, b) {
    return String(a.date).localeCompare(String(b.date)) || String(a.time || "").localeCompare(String(b.time || ""));
  }

  function normalizeCourse(raw) {
    const code = String(raw.code || "").trim();
    const course = Object.assign({}, raw, {
      code,
      id: code.toLowerCase(),
      area: raw.area || raw.department || null,
      exam: normalizeExam(raw),
      teachers: raw.teachers || [],
      links: raw.links || [],
      guestPasswords: raw.guestPasswords || [],
      faq: raw.faq || [],
    });
    course.modules = (raw.modules || []).map((m) =>
      Object.assign({}, m, {
        exam: normalizeExam(m),
        teachers: m.teachers || [],
        links: m.links || [],
        guestPasswords: m.guestPasswords || [],
      })
    );
    const ref = (item) =>
      Object.assign({}, item, {
        courseCode: code,
        courseId: course.id,
        courseTitle: course.title,
        moduleTitle: item.module ? (course.modules.find((m) => m.code === item.module) || {}).title || null : null,
      });
    course.notes = (raw.notes || []).map(ref).sort((a, b) => byDateAsc(b, a));
    course.deadlines = (raw.deadlines || []).map(ref).sort(byDateAsc);
    return course;
  }

  function normalizeCourses(rawList, manifest) {
    const order = (manifest || []).map((id) => String(id).toLowerCase());
    const courses = (rawList || []).map(normalizeCourse);
    if (order.length) {
      courses.sort((a, b) => {
        const ia = order.indexOf(a.id);
        const ib = order.indexOf(b.id);
        return (ia < 0 ? 1e6 : ia) - (ib < 0 ? 1e6 : ib);
      });
    }
    return courses;
  }

  function findCourse(courses, id) {
    const key = String(id || "").trim().toLowerCase();
    return courses.find((c) => c.id === key) || null;
  }

  function allTeachers(course) {
    const names = [...course.teachers];
    course.modules.forEach((m) => m.teachers.forEach((t) => names.push(t)));
    return [...new Set(names)];
  }

  // ---------- scadenze ----------
  function generalDeadlines(courses) {
    return (root.AIBH_DEADLINES || []).map((d) => {
      const course = d.course ? findCourse(courses, d.course) : null;
      return Object.assign({}, d, {
        courseCode: course ? course.code : null,
        courseId: course ? course.id : null,
        courseTitle: course ? course.title : null,
        moduleTitle: null,
      });
    });
  }

  function allDeadlines(courses) {
    const list = generalDeadlines(courses);
    courses.forEach((c) => list.push(...c.deadlines));
    return list.sort(byDateAsc);
  }

  function splitByTime(deadlines, now) {
    const upcoming = [];
    const past = [];
    deadlines.forEach((d) => ((daysUntil(d.date, now) ?? -1) >= 0 ? upcoming : past).push(d));
    return { upcoming, past: past.reverse() };
  }

  function nextDeadline(course, now) {
    return splitByTime(course.deadlines, now).upcoming[0] || null;
  }

  // ---------- calendario (.ics) ----------
  function icsText(value) {
    return stripHtml(value).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  }

  function foldLine(line) {
    const out = [];
    let rest = line;
    while (rest.length > 74) {
      out.push(rest.slice(0, 74));
      rest = " " + rest.slice(74);
    }
    out.push(rest);
    return out.join("\r\n");
  }

  function compactDate(date) {
    return `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  }

  function buildIcs(deadlines, calendarName, now) {
    const stamp = (now ? new Date(now) : new Date()).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//AIBH Guide//Deadlines//EN",
      "CALSCALE:GREGORIAN",
      `X-WR-CALNAME:${icsText(calendarName || "AIBH Guide")}`,
    ];
    deadlines.forEach((d) => {
      const date = parseDate(d.date);
      if (!date) return;
      const summary = d.courseTitle ? `${d.title} — ${d.courseTitle}` : d.title;
      const uidBase = `${d.date}-${d.courseCode || "general"}-${d.title}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      lines.push("BEGIN:VEVENT", `UID:${uidBase}@aibh-guide`, `DTSTAMP:${stamp}`);
      const time = /^(\d{2}):(\d{2})$/.exec(d.time || "");
      if (time) {
        const start = `${compactDate(date)}T${time[1]}${time[2]}00`;
        const endHour = String(Math.min(23, Number(time[1]) + 1)).padStart(2, "0");
        lines.push(`DTSTART:${start}`, `DTEND:${compactDate(date)}T${endHour}${time[2]}00`);
      } else {
        const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
        lines.push(`DTSTART;VALUE=DATE:${compactDate(date)}`, `DTEND;VALUE=DATE:${compactDate(next)}`);
      }
      lines.push(`SUMMARY:${icsText(summary)}`);
      const description = [d.moduleTitle, d.note].filter(Boolean).join("\n");
      if (description) lines.push(`DESCRIPTION:${icsText(description)}`);
      if (d.location) lines.push(`LOCATION:${icsText(d.location)}`);
      if (d.link) lines.push(`URL:${d.link}`);
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.map(foldLine).join("\r\n") + "\r\n";
  }

  function downloadIcs(deadlines, filename, calendarName) {
    const blob = new Blob([buildIcs(deadlines, calendarName)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "aibh-deadlines.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- caricamento ----------
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = src;
      el.async = false;
      el.onload = () => resolve();
      el.onerror = () => reject(new Error(`Could not load ${src}`));
      document.head.appendChild(el);
    });
  }

  let coursesPromise = null;
  function loadCourses() {
    if (coursesPromise) return coursesPromise;
    const manifest = (root.AIBH_COURSE_MANIFEST || []).map((id) => String(id).toLowerCase());
    const loaded = new Set((root.AIBH_COURSES || []).map((c) => String(c.code || "").toLowerCase()));
    const missing = manifest.filter((id) => !loaded.has(id));
    coursesPromise = Promise.all(
      missing.map((id) =>
        loadScript(`${COURSE_DIR}${id}.js`).catch((error) => {
          console.warn(error.message);
        })
      )
    ).then(() => normalizeCourses(root.AIBH_COURSES || [], manifest));
    return coursesPromise;
  }

  // ---------- piccoli blocchi HTML riusati ----------
  function linksHtml(links) {
    if (!links || !links.length) return "";
    return `<ul class="link-list">${links
      .map((l) => `<li><a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label)} <span aria-hidden="true">↗</span></a></li>`)
      .join("")}</ul>`;
  }

  function passwordsHtml(passwords) {
    if (!passwords || !passwords.length) return "";
    const rows = passwords
      .map(
        (p) => `
        <div class="copy-row">
          <span>${escapeHtml(p.label)}:</span>
          <code>${escapeHtml(p.value)}</code>
          <button class="btn-ghost" type="button" data-copy="${escapeHtml(p.value)}">Copy</button>
        </div>`
      )
      .join("");
    return `<div class="pw-block"><small class="label">Guest access password</small><div class="pw-list">${rows}</div></div>`;
  }

  function bindCopyButtons(container) {
    container.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-copy]");
      if (!btn || !root.navigator || !navigator.clipboard) return;
      navigator.clipboard.writeText(btn.dataset.copy).then(() => {
        const old = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = old), 1200);
      });
    });
  }

  function areaBadge(area) {
    return area ? `<span class="badge b-${escapeHtml(area)}">${escapeHtml(area)}</span>` : "";
  }

  function semesterLabel(semester) {
    if (!semester) return "";
    return semester === "year" ? "Full year" : `${semester} semester`;
  }

  Object.assign(AIBH, {
    escapeHtml,
    stripHtml,
    parseDate,
    daysUntil,
    formatDate,
    relativeDay,
    dateParts,
    normalizeCourse,
    normalizeCourses,
    findCourse,
    allTeachers,
    allDeadlines,
    splitByTime,
    nextDeadline,
    buildIcs,
    downloadIcs,
    loadCourses,
    linksHtml,
    passwordsHtml,
    bindCopyButtons,
    areaBadge,
    semesterLabel,
  });

  if (typeof module !== "undefined" && module.exports) module.exports = AIBH;
})(typeof window !== "undefined" ? window : globalThis);

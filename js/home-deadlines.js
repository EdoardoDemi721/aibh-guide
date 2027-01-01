// Home: prossime scadenze di tutti i corsi + quelle generali (data/deadlines.js).
(function () {
  const AIBH = window.AIBH;
  const esc = AIBH.escapeHtml;
  const listEl = document.getElementById("home-deadlines");
  const icsBtn = document.getElementById("deadlines-ics");
  if (!listEl) return;
  const limit = (window.AIBH_SITE && window.AIBH_SITE.homeDeadlines) || 6;

  function row(d) {
    const p = AIBH.dateParts(d.date);
    const soon = AIBH.daysUntil(d.date) <= 7;
    const where = d.courseId
      ? `<a href="course.html?id=${esc(d.courseId)}#deadlines">${esc(d.courseTitle)}</a>`
      : `<span>General</span>`;
    return `
      <li class="deadline${soon ? " is-soon" : ""}">
        <time class="date-tile" datetime="${esc(d.date)}"><span>${esc(p.month)}</span><strong>${esc(p.day)}</strong><small>${esc(p.weekday)}</small></time>
        <div class="deadline-body">
          <div class="deadline-title"><strong>${esc(d.title)}</strong></div>
          <div class="deadline-meta">
            ${where}
            <span>${esc(AIBH.relativeDay(d.date))}${d.time ? ` · ${esc(d.time)}` : ""}</span>
            ${d.link ? `<a href="${esc(d.link)}" target="_blank" rel="noopener">Details ↗</a>` : ""}
          </div>
        </div>
      </li>`;
  }

  AIBH.loadCourses().then((courses) => {
    const { upcoming } = AIBH.splitByTime(AIBH.allDeadlines(courses));
    if (!upcoming.length) {
      listEl.outerHTML = `<p class="empty-state">No upcoming deadlines right now.</p>`;
      return;
    }
    listEl.innerHTML = upcoming.slice(0, limit).map(row).join("");
    if (icsBtn) {
      icsBtn.hidden = false;
      icsBtn.addEventListener("click", () => AIBH.downloadIcs(upcoming, "aibh-deadlines.ics", "AIBH deadlines"));
    }
  });
})();

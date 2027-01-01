(function () {
  const file = location.pathname.split("/").pop() || "index.html";
  // le pagine di dettaglio evidenziano la voce di menu della loro sezione
  const page = { "course.html": "courses.html" }[file] || file;
  const items = [
    ["index.html", "Home"],
    ["courses.html", "Courses"],
    ["timetable.html", "Timetable"],
    ["faq.html", "FAQ"],
  ];

  const savedTheme = localStorage.getItem("theme");
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", savedTheme || systemTheme);

  const themeIcon =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>';

  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="topbar">
        <div class="topbar-inner">
          <span>Unofficial student guide · not affiliated with the University of Turin</span>
          <a href="https://www.unito.it" target="_blank" rel="noopener">unito.it ↗</a>
        </div>
      </div>
      <div class="header-inner">
        <a class="brand" href="index.html" aria-label="AIBH Guide, home">
          <span class="brand-mark" aria-hidden="true">AI<br>BH</span>
          <span class="brand-text">
            <strong>AIBH Guide</strong>
            <small>AI for Biomedicine &amp; Healthcare</small>
          </span>
        </a>
        <nav class="nav-links" aria-label="Main">
          ${items
            .map(
              ([href, label]) =>
                `<a href="${href}" class="${page === href ? "active" : ""}"${page === href ? ' aria-current="page"' : ""}>${label}</a>`
            )
            .join("")}
          <button class="btn-ghost" id="theme-toggle" type="button" aria-label="Switch light/dark theme">${themeIcon}</button>
        </nav>
      </div>`;
    document.getElementById("theme-toggle").addEventListener("click", () => {
      const next =
        document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
    });
  }

  // Breadcrumb nelle pagine interne
  const pageTitle = document.querySelector(".page-title");
  const current = items.find(([href]) => href === page);
  if (pageTitle && current && page === file && page !== "index.html" && pageTitle.dataset.breadcrumb !== "manual") {
    pageTitle.insertAdjacentHTML(
      "afterbegin",
      `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><span>${current[1]}</span></nav>`
    );
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="footer-inner">
        <div class="footer-brand">
          <strong>AIBH Guide</strong>
          <p>Unofficial AIBH student guide.<span class="disclaimer">It may contain mistakes. For critical deadlines always check the official UniTo guidelines.</span></p>
        </div>
        <div class="footer-col">
          <h4>Guide</h4>
          ${items.map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}
        </div>
        <div class="footer-col">
          <h4>Official</h4>
          <a href="https://www.unito.it/didattica/offerta-formativa/corsi-di-studio/artificial-intelligence-biomedicine-and-healthcare" target="_blank" rel="noopener">Degree page ↗</a>
          <a href="https://www.unito.it" target="_blank" rel="noopener">unito.it ↗</a>
        </div>
      </div>`;
  }
})();

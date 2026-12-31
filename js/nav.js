(function () {
  const page = location.pathname.split("/").pop() || "index.html";
  const items = [
    ["index.html", "Home"],
    ["courses.html", "Courses"],
    ["timetable.html", "Timetable"],
    ["faq.html", "FAQ"],
  ];

  const savedTheme = localStorage.getItem("theme");
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", savedTheme || systemTheme);

  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="header-inner">
        <a class="brand" href="index.html">AIBH Guide</a>
        <nav class="nav-links">
          ${items
            .map(
              ([href, label]) =>
                `<a href="${href}" class="${page === href ? "active" : ""}">${label}</a>`
            )
            .join("")}
          <button class="btn-ghost" id="theme-toggle" type="button" aria-label="Switch light/dark theme"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg></button>
        </nav>
      </div>`;
    document.getElementById("theme-toggle").addEventListener("click", () => {
      const next =
        document.documentElement.getAttribute("data-theme") === "dark"
          ? "light"
          : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
    });
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `Unofficial AIBH student guide.<span class="disclaimer">It may contain mistakes. For critical deadlines always check the official UniTo guidelines.</span>`;
  }
})();

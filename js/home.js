(function () {
  const courses = window.COURSES_CONFIG || [];
  const groups = (window.FAQ_CONFIG && window.FAQ_CONFIG.categories) || [];
  const modules = courses.reduce((n, c) => n + ((c.modules && c.modules.length) || 1), 0);
  const faqs = groups.reduce((n, g) => n + ((g.items && g.items.length) || 0), 0);
  const values = { courses: courses.length, modules, faqs };

  document.querySelectorAll("[data-stat]").forEach((el) => {
    const value = values[el.dataset.stat];
    if (typeof value === "number") el.textContent = value;
  });
})();

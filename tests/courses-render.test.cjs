const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");
const { runInNewContext } = require("node:vm");
const path = require("node:path");

test("renders available course details without draft placeholders", () => {
  const listEl = { innerHTML: "", addEventListener() {} };
  const chipsEl = { innerHTML: "", addEventListener() {}, querySelectorAll: () => [] };
  const searchEl = { value: "", addEventListener() {} };
  const window = {
    COURSES_CONFIG: [
      {
        code: "COURSE1",
        title: "Example course",
        semester: "1st",
        modules: [
          {
            code: "COURSE1A",
            title: "Example module",
            examMode: null,
            period: "Winter session",
          },
        ],
      },
    ],
  };
  const document = {
    getElementById(id) {
      return {
        "course-list": listEl,
        "filter-chips": chipsEl,
        "course-search": searchEl,
      }[id];
    },
  };

  runInNewContext(
    readFileSync(path.join(__dirname, "../js/courses-render.js"), "utf8"),
    { document, window }
  );

  assert.match(listEl.innerHTML, /Winter session/);
  assert.doesNotMatch(listEl.innerHTML, /TBD|Final grade|Exam mode/);
  assert.equal((listEl.innerHTML.match(/class="meta-grid"/g) || []).length, 1);
});

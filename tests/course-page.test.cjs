const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");
const { runInNewContext } = require("node:vm");
const path = require("node:path");

const read = (file) => readFileSync(path.join(__dirname, "..", file), "utf8");
const flush = () => new Promise((resolve) => setImmediate(resolve));

function render(courses, search) {
  const root = { innerHTML: "", addEventListener() {}, querySelectorAll: () => [], querySelector: () => null };
  const window = {
    AIBH_COURSE_MANIFEST: courses.map((c) => c.code.toLowerCase()),
    AIBH_COURSES: courses,
    AIBH_SITE: { repoUrl: "https://github.com/example/repo" },
  };
  const document = { title: "", getElementById: (id) => (id === "course-root" ? root : null) };
  const ctx = { window, document, location: { search, hash: "" }, URLSearchParams, setTimeout, console };
  runInNewContext(read("js/aibh-data.js"), ctx);
  runInNewContext(read("js/course-page.js"), ctx);
  return { root, document };
}

const course = {
  code: "ONC0001",
  title: "Example course",
  semester: "1st",
  department: "med",
  exam: { mode: "Written", validity: "One year", rules: ["Bring your ID"] },
  modules: [
    { code: "ONC0001A", title: "Module A", teachers: ["Ada Lovelace"], exam: { mode: "MCQ", period: "Winter" } },
    { code: "ONC0001B", title: "Module B" },
  ],
  notes: [{ date: "2026-12-01", text: "Slides 10–20 are not in the exam.", source: "Lecture", module: "ONC0001A" }],
  deadlines: [
    { date: "2099-01-18", title: "Exam", type: "exam" },
    { date: "2000-01-01", title: "Old booking", type: "booking" },
  ],
  faq: [{ q: "Is attendance mandatory?", a: "No." }],
};

test("renders every section of a course page from its data", async () => {
  const { root, document } = render([course], "?id=ONC0001");
  await flush();
  const html = root.innerHTML;

  assert.equal(document.title, "Example course — AIBH Guide");
  for (const id of ["overview", "exam", "modules", "notes", "deadlines", "questions"]) {
    assert.match(html, new RegExp(`id="${id}"`), `missing section ${id}`);
  }
  assert.match(html, /Bring your ID/);
  assert.match(html, /<td>MCQ<\/td>/);
  assert.match(html, /id="module-onc0001a"/);
  assert.match(html, /Slides 10–20 are not in the exam\./);
  assert.match(html, /Past deadlines \(1\)/);
  assert.match(html, /data-ics/);
  assert.match(html, /Is attendance mandatory\?/);
  assert.match(html, /issues\/new\?template=course-info\.yml/);
});

test("shows empty states instead of hiding missing information", async () => {
  const { root } = render([{ code: "ONC0002", title: "Bare course", department: "inf" }], "?id=onc0002");
  await flush();
  assert.match(root.innerHTML, /No exam information yet\./);
  assert.match(root.innerHTML, /No deadlines yet\./);
  assert.match(root.innerHTML, /no separate modules/);
});

test("handles an unknown course", async () => {
  const { root, document } = render([course], "?id=nope");
  await flush();
  assert.match(root.innerHTML, /Course not found/);
  assert.match(document.title, /not found/);
});

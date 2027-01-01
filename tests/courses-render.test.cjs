const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");
const { runInNewContext } = require("node:vm");
const path = require("node:path");

const read = (file) => readFileSync(path.join(__dirname, "..", file), "utf8");
const flush = () => new Promise((resolve) => setImmediate(resolve));

function element() {
  return { innerHTML: "", value: "", addEventListener() {}, querySelectorAll: () => [] };
}

function context(courses, elements) {
  const window = { AIBH_COURSE_MANIFEST: courses.map((c) => c.code.toLowerCase()), AIBH_COURSES: courses };
  const document = { title: "", getElementById: (id) => elements[id] || null };
  const ctx = { window, document, URLSearchParams, setTimeout, console };
  runInNewContext(read("js/aibh-data.js"), ctx);
  return ctx;
}

const sample = [
  {
    code: "ONC0001",
    title: "Example course",
    semester: "1st",
    department: "med",
    summary: "A short line.",
    modules: [{ code: "ONC0001A", title: "Example module", teachers: ["Ada Lovelace"], exam: { mode: "MCQ" } }],
    deadlines: [{ date: "2099-01-18", title: "Written exam", type: "exam" }],
  },
  { code: "ONC0002", title: "Other course", semester: "2nd", department: "inf" },
];

test("the course index links each course to its own page and shows the next deadline", async () => {
  const els = { "course-list": element(), "course-search": element(), "filter-chips": element() };
  const ctx = context(sample, els);
  runInNewContext(read("js/courses-render.js"), ctx);
  await flush();

  const html = els["course-list"].innerHTML;
  assert.match(html, /href="course\.html\?id=onc0001"/);
  assert.match(html, /href="course\.html\?id=onc0002"/);
  assert.match(html, /Written exam · 18 Jan/);
  assert.match(html, /1 module/);
  assert.match(html, /MCQ/);
  assert.match(html, /1st semester/);
  assert.match(els["filter-chips"].innerHTML, /data-filter="inf"/);
});

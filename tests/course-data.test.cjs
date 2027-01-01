// Valida tutti i dati in data/: se qualcosa non va, il deploy si ferma.
const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { runInNewContext } = require("node:vm");
const { readCourseFile } = require("../scripts/course_file.js");
const { validDate } = require("../scripts/add_course_info.js");

const DATA = path.join(__dirname, "..", "data");
const COURSES = path.join(DATA, "courses");
const AREAS = ["med", "mat", "inf"];
const SEMESTERS = ["1st", "2nd", "year", null];
const TYPES = ["exam", "booking", "deadline", "other"];

function loadGlobal(file, name) {
  const window = {};
  runInNewContext(readFileSync(file, "utf8"), { window }, { filename: file });
  return JSON.parse(JSON.stringify(window[name]));
}

const manifest = loadGlobal(path.join(COURSES, "index.js"), "AIBH_COURSE_MANIFEST");
const courseFiles = readdirSync(COURSES).filter((f) => f.endsWith(".js") && f !== "index.js" && !f.startsWith("_"));

test("the manifest lists every course file exactly once", () => {
  assert.ok(Array.isArray(manifest) && manifest.length, "index.js must list at least one course");
  assert.equal(new Set(manifest).size, manifest.length, "duplicate ids in index.js");
  const ids = courseFiles.map((f) => f.replace(/\.js$/, ""));
  for (const id of manifest) assert.ok(ids.includes(id), `index.js lists "${id}" but data/courses/${id}.js does not exist`);
  for (const id of ids) assert.ok(manifest.includes(id), `data/courses/${id}.js exists but is not listed in index.js`);
});

function checkDated(list, label, course, moduleCodes, extra) {
  assert.ok(Array.isArray(list), `${course.code}: ${label} must be a list`);
  list.forEach((item, i) => {
    const where = `${course.code} ${label}[${i}]`;
    assert.ok(validDate(item.date), `${where}: date "${item.date}" is not YYYY-MM-DD`);
    if (item.module != null) assert.ok(moduleCodes.includes(item.module), `${where}: unknown module "${item.module}"`);
    if (extra) extra(item, where);
  });
}

for (const file of courseFiles) {
  test(`data/courses/${file} is valid`, () => {
    const c = readCourseFile(path.join(COURSES, file));
    assert.equal(String(c.code).toLowerCase(), file.replace(/\.js$/, ""), "code must match the file name");
    assert.ok(c.title, "title is required");
    assert.ok(AREAS.includes(c.department || c.area), `department must be one of ${AREAS.join(", ")}`);
    assert.ok(SEMESTERS.includes(c.semester ?? null), `semester must be one of 1st, 2nd, year`);

    const modules = c.modules || [];
    const moduleCodes = modules.map((m) => m.code);
    assert.equal(new Set(moduleCodes).size, moduleCodes.length, "duplicate module codes");
    modules.forEach((m) => {
      assert.ok(m.code && m.title, `every module needs code and title (${m.code || "?"})`);
      assert.ok(SEMESTERS.includes(m.semester ?? null), `${m.code}: invalid semester`);
    });

    [...(c.links || []), ...modules.flatMap((m) => m.links || [])].forEach((l) => {
      assert.ok(l.label && /^https?:\/\//.test(l.url), `link "${l.label}" needs a label and an http(s) url`);
    });

    checkDated(c.deadlines || [], "deadlines", c, moduleCodes, (d, where) => {
      assert.ok(d.title, `${where}: title is required`);
      assert.ok(TYPES.includes(d.type || "other"), `${where}: type must be one of ${TYPES.join(", ")}`);
      if (d.time) assert.match(d.time, /^([01]\d|2[0-3]):[0-5]\d$/, `${where}: time must be HH:MM`);
    });
    checkDated(c.notes || [], "notes", c, moduleCodes, (n, where) => assert.ok(n.text, `${where}: text is required`));
    (c.faq || []).forEach((f, i) => assert.ok(f.q && f.a, `${c.code} faq[${i}]: q and a are required`));
  });
}

test("general deadlines are valid", () => {
  const list = loadGlobal(path.join(DATA, "deadlines.js"), "AIBH_DEADLINES");
  assert.ok(Array.isArray(list));
  list.forEach((d, i) => {
    assert.ok(validDate(d.date), `deadlines.js[${i}]: date "${d.date}" is not YYYY-MM-DD`);
    assert.ok(d.title, `deadlines.js[${i}]: title is required`);
    assert.ok(TYPES.includes(d.type || "other"), `deadlines.js[${i}]: invalid type`);
    if (d.course) assert.ok(manifest.includes(String(d.course).toLowerCase()), `deadlines.js[${i}]: unknown course "${d.course}"`);
  });
});

test("the template stays a valid example", () => {
  const t = readCourseFile(path.join(COURSES, "_template.js"));
  assert.ok(t.code && t.modules && t.deadlines && t.notes && t.faq);
});

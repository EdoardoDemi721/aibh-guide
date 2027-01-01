const assert = require("node:assert/strict");
const test = require("node:test");
const { addCourseInfo } = require("../scripts/add_course_info.js");
const { parseCourseSource, serializeCourse } = require("../scripts/course_file.js");

const base = {
  code: "ONC0001",
  title: "Example",
  modules: [{ code: "ONC0001A", title: "Module A" }],
  deadlines: [{ date: "2027-03-01", title: "Later", type: "exam" }],
  notes: [],
  faq: [],
};

test("adds a deadline in date order with escaped details", () => {
  const next = addCourseInfo(base, {
    kind: "deadline",
    date: "2027-01-10",
    title: "Booking closes",
    type: "booking",
    time: "23:59",
    text: "Use <Esse3>\nnot email",
    module: "onc0001a",
  });
  assert.deepEqual(next.deadlines.map((d) => d.title), ["Booking closes", "Later"]);
  assert.deepEqual(next.deadlines[0], {
    date: "2027-01-10",
    time: "23:59",
    title: "Booking closes",
    type: "booking",
    module: "ONC0001A",
    note: "Use &lt;Esse3&gt;<br>not email",
  });
  assert.equal(base.deadlines.length, 1, "the input must not be modified");
});

test("adds notes and FAQs", () => {
  const withNote = addCourseInfo(base, { kind: "note", date: "2026-12-01", text: "Chapter 3 is optional", source: "Lecture", title: "Prof X" });
  assert.deepEqual(withNote.notes[0], { date: "2026-12-01", text: "Chapter 3 is optional", source: "Lecture", author: "Prof X", module: null });
  const withFaq = addCourseInfo(base, { kind: "faq", title: "Is it open book?", text: "No." });
  assert.deepEqual(withFaq.faq[0], { q: "Is it open book?", a: "No." });
});

test("rejects incomplete or invalid input", () => {
  assert.throws(() => addCourseInfo(base, { kind: "deadline", date: "2027-02-30", title: "x" }), /valid date/);
  assert.throws(() => addCourseInfo(base, { kind: "deadline", date: "2027-02-01" }), /title/);
  assert.throws(() => addCourseInfo(base, { kind: "note", date: "2027-02-01" }), /text/);
  assert.throws(() => addCourseInfo(base, { kind: "faq", title: "Q?" }), /answer/);
  assert.throws(() => addCourseInfo(base, { kind: "note", date: "2027-02-01", text: "x", module: "ONC9999Z" }), /does not exist/);
  assert.throws(() => addCourseInfo(base, { kind: "party" }), /Kind/);
});

test("course files round-trip through the serializer", () => {
  assert.deepEqual(parseCourseSource(serializeCourse(base)), base);
});

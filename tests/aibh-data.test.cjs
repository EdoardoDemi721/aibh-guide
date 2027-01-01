const assert = require("node:assert/strict");
const test = require("node:test");
const AIBH = require("../js/aibh-data.js");

test("parses config dates as local days and rejects invalid ones", () => {
  assert.equal(AIBH.parseDate("2027-01-18").getDate(), 18);
  assert.equal(AIBH.parseDate("2027-02-30"), null);
  assert.equal(AIBH.parseDate("18/01/2027"), null);
  assert.equal(AIBH.daysUntil("2027-01-18", new Date(2027, 0, 1, 23, 30)), 17);
  assert.equal(AIBH.relativeDay("2027-01-02", new Date(2027, 0, 1)), "tomorrow");
});

test("normalizes legacy exam fields and sorts notes and deadlines", () => {
  const course = AIBH.normalizeCourse({
    code: "ONC0001",
    title: "Example",
    department: "mat",
    modules: [{ code: "ONC0001A", title: "Module A", examMode: "MCQ", period: "Winter" }],
    notes: [
      { date: "2026-10-01", text: "old" },
      { date: "2026-12-01", text: "new", module: "ONC0001A" },
    ],
    deadlines: [
      { date: "2027-02-01", title: "B" },
      { date: "2027-01-01", title: "A" },
    ],
  });
  assert.equal(course.id, "onc0001");
  assert.equal(course.area, "mat");
  assert.deepEqual(course.modules[0].exam, { mode: "MCQ", period: "Winter", finalGrade: null });
  assert.deepEqual(course.notes.map((n) => n.text), ["new", "old"]);
  assert.equal(course.notes[0].moduleTitle, "Module A");
  assert.deepEqual(course.deadlines.map((d) => d.title), ["A", "B"]);
  assert.equal(course.deadlines[0].courseTitle, "Example");
});

test("splits deadlines into upcoming and past", () => {
  const now = new Date(2027, 0, 10);
  const { upcoming, past } = AIBH.splitByTime(
    [{ date: "2027-01-05", title: "past" }, { date: "2027-01-10", title: "today" }, { date: "2027-02-01", title: "later" }],
    now
  );
  assert.deepEqual(upcoming.map((d) => d.title), ["today", "later"]);
  assert.deepEqual(past.map((d) => d.title), ["past"]);
});

test("orders courses by manifest", () => {
  const list = AIBH.normalizeCourses(
    [{ code: "B", title: "b" }, { code: "A", title: "a" }],
    ["a", "b"]
  );
  assert.deepEqual(list.map((c) => c.code), ["A", "B"]);
});

test("builds a valid calendar with escaped text", () => {
  const ics = AIBH.buildIcs(
    [
      { date: "2027-01-18", title: "Exam; all, modules", courseTitle: "Tissue", courseCode: "ONC0252" },
      { date: "2027-02-02", time: "09:30", title: "Written", note: "Room <b>A</b>" },
    ],
    "Test",
    new Date(Date.UTC(2027, 0, 1))
  );
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /DTSTART;VALUE=DATE:20270118\r\nDTEND;VALUE=DATE:20270119/);
  assert.match(ics, /SUMMARY:Exam\\; all\\, modules — Tissue/);
  assert.match(ics, /DTSTART:20270202T093000\r\nDTEND:20270202T103000/);
  assert.match(ics, /DESCRIPTION:Room A/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
});

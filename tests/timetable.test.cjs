const assert = require("node:assert/strict");
const test = require("node:test");
const { applyCourses, parseICS } = require("../js/timetable.js");

const calendar = `BEGIN:VCALENDAR
BEGIN:VEVENT
SUMMARY:Introduction to Data Mining
DTSTART:20261006T100000
DTEND:20261006T120000
LOCATION:Room 12
DESCRIPTION:Lecture\\nBring notes
END:VEVENT
BEGIN:VEVENT
SUMMARY:Unrelated course
DTSTART:20261006T130000
DTEND:20261006T140000
END:VEVENT
END:VCALENDAR`;

test("parses, sorts, and filters calendar events to configured classes", () => {
  const parsed = parseICS(calendar);
  const classes = applyCourses(parsed);

  assert.equal(parsed.length, 2);
  assert.equal(classes.length, 1);
  assert.equal(classes[0].title, "Machine Learning");
  assert.equal(classes[0].location, "Room 12");
  assert.equal(classes[0].description, "Lecture\nBring notes");
  assert.equal(classes[0].group, "Computer science");
});

test("uses configured class times for matching weekdays", () => {
  const [classEvent] = applyCourses(parseICS(calendar));

  assert.equal(classEvent.start.getHours(), 14);
  assert.equal(classEvent.start.getMinutes(), 15);
  assert.equal(classEvent.end.getHours(), 16);
  assert.equal(classEvent.end.getMinutes(), 15);
});

test("parses all-day dates and supplies a default duration", () => {
  const [event] = parseICS(`BEGIN:VCALENDAR
BEGIN:VEVENT
SUMMARY:Holiday
DTSTART;VALUE=DATE:20261005
END:VEVENT
END:VCALENDAR`);

  assert.equal(event.allDay, true);
  assert.equal(event.start.getHours(), 0);
  assert.equal(event.end.getTime() - event.start.getTime(), 60 * 60 * 1000);
});

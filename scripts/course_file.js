// Lettura/scrittura dei file corso in data/courses/<codice>.js.
// Usato dal workflow "Add course info" e dai test di validazione.
const { readFileSync, writeFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

const HEADER = `// Course data. Edit the values below; see data/courses/README.md for every field.
// Dates are YYYY-MM-DD. Text fields may contain simple HTML (<br>, <strong>, <a>).
`;

function parseCourseSource(source, filename = "course file") {
  const window = {};
  runInNewContext(source, { window }, { filename });
  const list = window.AIBH_COURSES || [];
  if (list.length !== 1) {
    throw new Error(`${filename} must register exactly one course (found ${list.length}).`);
  }
  // copia "pulita" (oggetti del contesto vm → oggetti normali)
  return JSON.parse(JSON.stringify(list[0]));
}

function serializeCourse(course) {
  return `${HEADER}(window.AIBH_COURSES = window.AIBH_COURSES || []).push(${JSON.stringify(course, null, 2)});\n`;
}

function readCourseFile(path) {
  return parseCourseSource(readFileSync(path, "utf8"), path);
}

function writeCourseFile(path, course) {
  writeFileSync(path, serializeCourse(course), "utf8");
}

module.exports = { HEADER, parseCourseSource, serializeCourse, readCourseFile, writeCourseFile };

#!/usr/bin/env node
// Aggiunge una scadenza, un'indicazione o una FAQ al file di un corso.
// Usato dal workflow "Add course info" (variabili d'ambiente COURSE_*).
const path = require("node:path");
const { existsSync } = require("node:fs");
const { readCourseFile, writeCourseFile } = require("./course_file.js");

const KINDS = ["deadline", "note", "faq"];
const DEADLINE_TYPES = ["exam", "booking", "deadline", "other"];

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function plainToHtml(text) {
  return escapeHtml(text.trim()).replace(/\r?\n/g, "<br>");
}

function validDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
}

function clean(value) {
  return String(value || "").trim();
}

function addCourseInfo(course, input) {
  const kind = clean(input.kind).toLowerCase();
  if (!KINDS.includes(kind)) throw new Error(`Kind must be one of: ${KINDS.join(", ")}.`);

  const moduleCode = clean(input.module).toUpperCase() || null;
  if (moduleCode && !(course.modules || []).some((m) => m.code === moduleCode)) {
    throw new Error(`Module ${moduleCode} does not exist in ${course.code}.`);
  }

  const date = clean(input.date);
  const title = clean(input.title);
  const text = clean(input.text);
  const source = clean(input.source) || null;
  const next = JSON.parse(JSON.stringify(course));

  if (kind === "deadline") {
    if (!validDate(date)) throw new Error("A deadline needs a valid date (YYYY-MM-DD).");
    if (!title) throw new Error("A deadline needs a title.");
    const time = clean(input.time) || null;
    if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error("Time must be HH:MM.");
    const type = clean(input.type).toLowerCase() || "other";
    if (!DEADLINE_TYPES.includes(type)) throw new Error(`Type must be one of: ${DEADLINE_TYPES.join(", ")}.`);
    next.deadlines = next.deadlines || [];
    next.deadlines.push({ date, time, title, type, module: moduleCode, note: text ? plainToHtml(text) : null });
    next.deadlines.sort((a, b) => a.date.localeCompare(b.date));
  }

  if (kind === "note") {
    if (!validDate(date)) throw new Error("A note needs a valid date (YYYY-MM-DD).");
    if (!text) throw new Error("A note needs some text.");
    next.notes = next.notes || [];
    next.notes.push({ date, text: plainToHtml(text), source, author: title || null, module: moduleCode });
    next.notes.sort((a, b) => b.date.localeCompare(a.date));
  }

  if (kind === "faq") {
    if (!title || !text) throw new Error("A question needs both a question (title) and an answer (text).");
    next.faq = next.faq || [];
    next.faq.push({ q: title, a: plainToHtml(text) });
  }

  return next;
}

function main() {
  const code = clean(process.env.COURSE_CODE).toLowerCase();
  if (!/^[a-z0-9]+$/.test(code)) throw new Error("Course code is required (e.g. ONC0252).");
  const file = path.join(__dirname, "..", "data", "courses", `${code}.js`);
  if (!existsSync(file)) throw new Error(`No course file for ${code.toUpperCase()}.`);
  const updated = addCourseInfo(readCourseFile(file), {
    kind: process.env.COURSE_KIND,
    date: process.env.COURSE_DATE,
    time: process.env.COURSE_TIME,
    type: process.env.COURSE_TYPE,
    title: process.env.COURSE_TITLE,
    text: process.env.COURSE_TEXT,
    source: process.env.COURSE_SOURCE,
    module: process.env.COURSE_MODULE,
  });
  writeCourseFile(file, updated);
  console.log(`Updated data/courses/${code}.js`);
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { addCourseInfo, validDate };

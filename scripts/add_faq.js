#!/usr/bin/env node

const { readFileSync, writeFileSync } = require("node:fs");
const path = require("node:path");

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function addFaq(source, { title, answer, category }) {
  const cleanTitle = title.trim();
  const cleanCategory = category.trim();
  const cleanAnswer = answer.trim();
  if (!cleanTitle || !cleanCategory || !cleanAnswer) {
    throw new Error("Title, answer, and category are required.");
  }

  const insertionPoint = /\n  \]\n\};\s*$/;
  const match = source.match(insertionPoint);
  if (!match) {
    throw new Error("Could not locate the end of FAQ_CONFIG.categories.");
  }

  const escapedAnswer = escapeHtml(cleanAnswer).replace(/\r?\n/g, "<br>");
  const newGroup = `,\n    {\n      category: ${JSON.stringify(cleanCategory)},\n      items: [\n        {\n          q: ${JSON.stringify(cleanTitle)},\n          a: ${JSON.stringify(escapedAnswer)}\n        }\n      ]\n    }`;
  return source.replace(insertionPoint, `${newGroup}\n  ]\n};`);
}

function main() {
  const faqPath = path.join(__dirname, "..", "data", "config_faq.js");
  const source = readFileSync(faqPath, "utf8");
  const updated = addFaq(source, {
    title: process.env.FAQ_TITLE || "",
    answer: process.env.FAQ_ANSWER || "",
    category: process.env.FAQ_CATEGORY || "",
  });
  writeFileSync(faqPath, updated, "utf8");
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { addFaq };

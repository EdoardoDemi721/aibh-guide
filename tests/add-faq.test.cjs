const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { runInNewContext } = require("node:vm");
const { addFaq } = require("../scripts/add_faq.js");

test("adds escaped plain-text FAQ fields as a category group", () => {
  const source = readFileSync(
    path.join(__dirname, "../data/config_faq.js"),
    "utf8"
  );
  const updated = addFaq(source, {
    title: 'What about "fees"?',
    answer: "First line\n<script>alert(1)</script>",
    category: "New & useful",
  });
  const window = {};

  runInNewContext(updated, { window });

  const addedGroup = window.FAQ_CONFIG.categories.at(-1);
  assert.equal(addedGroup.category, "New & useful");
  assert.deepEqual(
    JSON.parse(JSON.stringify(addedGroup.items[0])),
    {
      q: 'What about "fees"?',
      a: "First line<br>&lt;script&gt;alert(1)&lt;/script&gt;",
    }
  );
});

test("rejects empty FAQ fields", () => {
  const source = readFileSync(
    path.join(__dirname, "../data/config_faq.js"),
    "utf8"
  );

  assert.throws(
    () => addFaq(source, { title: " ", answer: "Answer", category: "Category" }),
    /required/
  );
});

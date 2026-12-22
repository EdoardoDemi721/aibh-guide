const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");
const { runInNewContext } = require("node:vm");
const path = require("node:path");

test("renders uncategorized FAQs under the configured default category", () => {
  const listEl = { innerHTML: "" };
  const searchEl = {
    value: "",
    addEventListener(event, callback) {
      this.onInput = callback;
    },
  };
  const window = {};
  const document = {
    getElementById(id) {
      return id === "faq-list" ? listEl : searchEl;
    },
  };
  const context = { document, window };

  runInNewContext(
    readFileSync(path.join(__dirname, "../data/config_faq.js"), "utf8"),
    context
  );
  const defaultCategory = window.FAQ_CONFIG.categories.find(
    (category) => !category.category
  );
  assert.ok(defaultCategory, "the FAQ config should include an uncategorized group");
  defaultCategory.items.push({
    q: "How do I ask another question?",
    a: "Contact the course team.",
  });
  runInNewContext(
    readFileSync(path.join(__dirname, "../js/faq-render.js"), "utf8"),
    context
  );

  assert.match(listEl.innerHTML, /<h2>Misc \/ Default<\/h2>/);
  assert.match(listEl.innerHTML, /<details class="faq-item">/);
  assert.match(listEl.innerHTML, /How do I ask another question\?/);
});

test("combines FAQ groups with the same category", () => {
  const listEl = { innerHTML: "" };
  const searchEl = {
    value: "",
    addEventListener() {},
  };
  const context = {
    document: {
      getElementById(id) {
        return id === "faq-list" ? listEl : searchEl;
      },
    },
    window: {
      FAQ_CONFIG: {
        categories: [
          { category: "Enrollment", items: [{ q: "Question one", a: "Answer one" }] },
          { category: "Enrollment", items: [{ q: "Question two", a: "Answer two" }] },
        ],
      },
    },
  };

  runInNewContext(
    readFileSync(path.join(__dirname, "../js/faq-render.js"), "utf8"),
    context
  );

  assert.equal((listEl.innerHTML.match(/<h2>Enrollment<\/h2>/g) || []).length, 1);
  assert.match(listEl.innerHTML, /Question one/);
  assert.match(listEl.innerHTML, /Question two/);
});

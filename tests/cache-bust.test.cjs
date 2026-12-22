const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const test = require("node:test");
const { runInNewContext } = require("node:vm");
const path = require("node:path");

test("versions dynamically requested local assets and leaves external URLs alone", async () => {
  class Element {
    setAttribute(name, value) {
      this[name] = value;
    }
  }
  class HTMLScriptElement extends Element {
    get src() {
      return this._src;
    }
    set src(value) {
      this._src = value;
    }
  }
  class HTMLLinkElement extends Element {
    get href() {
      return this._href;
    }
    set href(value) {
      this._href = value;
    }
  }
  class XMLHttpRequest {
    open(method, url) {
      this.request = [method, url];
    }
  }
  class Request {
    constructor(url) {
      this.url = url;
    }
  }

  const window = {
    fetch: async (url) => url,
  };
  const location = { origin: "https://example.test" };
  const document = {
    baseURI: "https://example.test/repo/courses.html",
    currentScript: { src: "https://example.test/repo/js/cache-bust.js?v=abc123" },
  };

  runInNewContext(
    readFileSync(path.join(__dirname, "../js/cache-bust.js"), "utf8"),
    {
      document,
      location,
      window,
      URL,
      Request,
      Element,
      HTMLScriptElement,
      HTMLLinkElement,
      XMLHttpRequest,
    }
  );

  assert.equal(
    await window.fetch("data/config.json?lang=it"),
    "https://example.test/repo/data/config.json?lang=it&v=abc123"
  );
  assert.equal(
    await window.fetch("https://cdn.example/data.json"),
    "https://cdn.example/data.json"
  );
  assert.equal(
    (await window.fetch(new Request("https://example.test/repo/data/request.json?x=1"))).url,
    "https://example.test/repo/data/request.json?x=1&v=abc123"
  );

  const script = new HTMLScriptElement();
  script.src = "js/extra.js";
  assert.equal(script.src, "https://example.test/repo/js/extra.js?v=abc123");
  script.setAttribute("src", "js/other.js");
  assert.equal(script.src, "https://example.test/repo/js/other.js?v=abc123");

  const link = new HTMLLinkElement();
  link.href = "css/extra.css";
  assert.equal(link.href, "https://example.test/repo/css/extra.css?v=abc123");

  const request = new XMLHttpRequest();
  request.open("GET", "data/legacy.json");
  assert.deepEqual(request.request, [
    "GET",
    "https://example.test/repo/data/legacy.json?v=abc123",
  ]);
});

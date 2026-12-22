(function () {
  const scriptUrl = document.currentScript && document.currentScript.src;
  const version = scriptUrl
    ? new URL(scriptUrl, document.baseURI).searchParams.get("v") || "local"
    : "local";
  const assetPattern = /\.(?:js|css|json)(?:$|[?#])/i;

  function versionAsset(value) {
    const raw = value instanceof URL ? value.href : String(value);
    const url = new URL(raw, document.baseURI);
    if (url.origin !== location.origin || !assetPattern.test(url.pathname)) {
      return raw;
    }
    url.searchParams.set("v", version);
    return url.href;
  }

  window.assetUrl = versionAsset;

  const originalFetch = window.fetch;
  window.fetch = function (input, init) {
    if (typeof input === "string" || input instanceof URL) {
      input = versionAsset(input);
    } else if (input instanceof Request) {
      const url = versionAsset(input.url);
      if (url !== input.url) input = new Request(url, input);
    }
    return originalFetch.call(this, input, init);
  };

  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...args) {
    return originalOpen.call(this, method, versionAsset(url), ...args);
  };

  const originalSetAttribute = Element.prototype.setAttribute;
  const patchUrlProperty = (prototype, property) => {
    const descriptor = Object.getOwnPropertyDescriptor(prototype, property);
    if (!descriptor || !descriptor.configurable || !descriptor.set) return;
    Object.defineProperty(prototype, property, {
      ...descriptor,
      set(value) {
        descriptor.set.call(this, versionAsset(value));
      },
    });
  };

  patchUrlProperty(HTMLScriptElement.prototype, "src");
  patchUrlProperty(HTMLLinkElement.prototype, "href");

  Element.prototype.setAttribute = function (name, value) {
    if (
      (this instanceof HTMLScriptElement && name.toLowerCase() === "src") ||
      (this instanceof HTMLLinkElement && name.toLowerCase() === "href")
    ) {
      value = versionAsset(value);
    }
    return originalSetAttribute.call(this, name, value);
  };
})();

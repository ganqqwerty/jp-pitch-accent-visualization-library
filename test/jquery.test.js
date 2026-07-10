import test from "node:test";
import assert from "node:assert/strict";
import { installPitchAccentPlugin } from "../integrations/jquery.js";

class FakeElement {
  constructor(name) {
    this.name = name;
    this.attributes = new Map();
    this.children = [];
    this._textContent = "";
  }

  set textContent(value) {
    this._textContent = String(value);
  }

  get textContent() {
    return this._textContent;
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  getAttribute(name) {
    return this.attributes.get(name);
  }

  append(...children) {
    this.children.push(...children);
  }

  replaceChildren(...children) {
    this.children = children;
  }
}

function withFakeDocument(callback) {
  const original = globalThis.document;
  globalThis.document = { createElementNS: (namespace, name) => new FakeElement(name) };
  try {
    return callback();
  } finally {
    globalThis.document = original;
  }
}

function createJQuery() {
  const $ = (elements) => Object.assign(Object.create($.fn), {
    elements,
    each(callback) {
      this.elements.forEach((element, index) => callback.call(element, index, element));
      return this;
    }
  });
  $.fn = {};
  return $;
}

test("registers a jQuery-compatible pitchAccent plugin", () => {
  withFakeDocument(() => {
    const $ = installPitchAccentPlugin(createJQuery());
    const host = new FakeElement("span");
    $( [host] ).pitchAccent(() => ({ reading: "ひとり", pitch: "LHL", tailPitch: "L", accent: 2 }));
    assert.equal(host.children.length, 1);
    assert.equal(host.children[0].name, "svg");
    assert.equal(host.children[0].getAttribute("viewBox"), "0 0 100 33");
  });
});

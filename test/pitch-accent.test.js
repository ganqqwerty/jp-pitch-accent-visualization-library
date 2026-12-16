import test from "node:test";
import assert from "node:assert/strict";
import {
  PITCH_ACCENT_THEMES,
  createPitchAccent,
  displayUnitsForReading,
  expandPitchForReading,
  fromAccent,
  pointsForPitch,
  splitMoras
} from "../src/pitch-accent.js";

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

test("splits small kana into their preceding mora", () => {
  assert.deepEqual(splitMoras("ちょっと"), ["ちょ", "っ", "と"]);
  assert.deepEqual(splitMoras("スポーツ"), ["ス", "ポ", "ー", "ツ"]);
});

test("contracted kana take one pitch but keep two visual cells", () => {
  assert.deepEqual(splitMoras("きゅう"), ["きゅ", "う"]);
  assert.deepEqual(expandPitchForReading("きゅ", "H"), { units: ["き", "ゅ"], pitch: "HH" });
  const reading = Object.freeze(["きゅ", "う"]);
  for (const input of ["きゅう", reading]) {
    assert.deepEqual(displayUnitsForReading(input), ["き", "ゅ", "う"]);
    assert.deepEqual(expandPitchForReading(input, ["H", "L"]), { units: ["き", "ゅ", "う"], pitch: "HHL" });
    assert.throws(() => expandPitchForReading(input, "HHL"), RangeError);
    assert.throws(() => expandPitchForReading(input, "L"), RangeError);
  }
  const render = value => withFakeDocument(() => createPitchAccent({ reading: value, pitch: "HL" }));
  assert.deepEqual(render(reading), render("きゅう"));
  assert.equal(render(reading).getAttribute("width"), "76");
  assert.deepEqual(expandPitchForReading(["ka", "ri"], "LH"), { units: ["ka", "ri"], pitch: "LH" });
});

test("combining and spacing voicing marks produce equivalent diagrams", () => {
  for (const [reading, expected] of [
    ["き\u3099ゅう", "ぎゅう"], ["き゛ゅう", "ぎゅう"], [["き\u3099ゅ", "う"], "ぎゅう"],
    ["は\u309aん", "ぱん"], ["は゜ん", "ぱん"], ["ハﾟン", "パン"], ["キﾞュウ", "ギュウ"]
  ]) {
    const options = fromAccent(expected, 1);
    assert.deepEqual(fromAccent(reading, 1), options);
    assert.deepEqual(splitMoras(reading), splitMoras(expected));
    const render = value => withFakeDocument(() => createPitchAccent({ reading: value, ...options, accent: 1 }));
    assert.deepEqual(render(reading), render(expected));
  }
  // No precomposed character exists for this pair.
  assert.deepEqual(displayUnitsForReading("か\u309a"), ["か\u309a"]);
  assert.deepEqual(splitMoras("か\u309a"), ["か\u309a"]);
});

test("half-width kana keep their glyphs and share the full-width pitch contour", () => {
  for (const [reading, expected] of [
    ["ﾊﾟﾝ", ["ﾊﾟ", "ﾝ"]], ["ｷｭｳ", ["ｷｭ", "ｳ"]], ["ｷﾞｭｳ", ["ｷﾞｭ", "ｳ"]],
    ["ｳﾞｧｲ", ["ｳﾞｧ", "ｲ"]], ["ｷｬｯﾁ", ["ｷｬ", "ｯ", "ﾁ"]], ["ｺｰﾋｰ", ["ｺ", "ｰ", "ﾋ", "ｰ"]],
    ["ﾐｭｰｼﾞｯｸ", ["ﾐｭ", "ｰ", "ｼﾞ", "ｯ", "ｸ"]], ["ｷﾞゅウ", ["ｷﾞゅ", "ウ"]]
  ]) {
    const full = reading.normalize("NFKC");
    const options = fromAccent(full, 1);
    for (const input of [reading, expected]) {
      assert.deepEqual(splitMoras(input), expected);
      assert.deepEqual(fromAccent(input, 1), options);
      const visual = expandPitchForReading(input, options.pitch);
      assert.equal(visual.pitch, expandPitchForReading(full, options.pitch).pitch);
      assert.equal(visual.units.join(""), reading);
      const svg = withFakeDocument(() => createPitchAccent({ reading: input, ...options }));
      assert.deepEqual(svg.children.slice(0, -1).map(node => node.textContent), visual.units);
      assert.equal(svg.getAttribute("aria-label"), reading + ": " + options.pitch);
    }
  }
  assert.deepEqual(displayUnitsForReading("ｷﾞｭｳ"), ["ｷﾞ", "ｭ", "ｳ"]);
  assert.deepEqual(displayUnitsForReading("ｷ\u3099ｭｳ"), ["ｷﾞ", "ｭ", "ｳ"]);
});

test("particles use the same display cells and do not shift the accent label", () => {
  const render = particle => withFakeDocument(() => createPitchAccent({
    reading: "きゅう", pitch: "LH", tailPitch: "L", particle, accent: 2
  }));
  for (const particle of ["か\u3099", ["か\u3099"], "か゛"]) {
    assert.deepEqual(render(particle), render("が"));
  }
  assert.deepEqual(render(["じゃ"]), render("じゃ"));
  assert.equal(render("ｶﾞ").children[3].textContent, "ｶﾞ");
  assert.equal(render("ｶﾞ").getAttribute("width"), render("ガ").getAttribute("width"));
  const svg = render("か\u3099");
  assert.equal(svg.getAttribute("width"), "124");
  assert.equal(svg.children[3].getAttribute("class"), "pitch-particle");
  assert.equal(svg.children[3].textContent, "が");
  assert.equal(svg.children[4].getAttribute("points"), pointsForPitch("LLHL", "L"));
});

test("keeps small kana as visual cells while inheriting the mora pitch", () => {
  assert.deepEqual(displayUnitsForReading("ちょっと"), ["ち", "ょ", "っ", "と"]);
  assert.deepEqual(expandPitchForReading("ちょっと", "HLL"), { units: ["ち", "ょ", "っ", "と"], pitch: "HHLL" });
});

test("creates the Kanshudo heiban and nakadaka polylines", () => {
  assert.equal(pointsForPitch("LHH", "H"), "2,30,24,30,24,3,46,3,70,3");
  assert.equal(pointsForPitch("LHL", "L"), "2,30,24,30,24,3,48,3,48,30,70,30");
  assert.equal(pointsForPitch(expandPitchForReading("ちょっと", "HLL").pitch, "L"), "2,3,22,3,48,3,48,30,70,30,94,30");
  assert.equal(pointsForPitch(expandPitchForReading("こうじょう", "LHHL").pitch, "L"), "2,30,24,30,24,3,46,3,70,3,96,3,96,30,118,30");
});

test("accepts custom graph geometry for line shape changes", () => {
  assert.equal(
    pointsForPitch("LHL", "L", { highY: 6, lowY: 26, textX: 10, moraWidth: 20, transitionEndInset: 8, normalEndInset: 7 }),
    "2,26,18,26,18,6,38,6,38,26,57,26"
  );
});

test("keeps all expanded word characters styled as word text", () => {
  const svg = withFakeDocument(() => createPitchAccent({ reading: "ちょっと", pitch: "HLL", tailPitch: "L", accent: 1 }));
  const textNodes = svg.children.filter((child) => child.name === "text");
  assert.deepEqual(textNodes.map((node) => node.textContent), ["ち", "ょ", "っ", "と", "1"]);
  assert.deepEqual(textNodes.slice(0, 4).map((node) => node.getAttribute("class")), ["pitch-char", "pitch-char", "pitch-char", "pitch-char"]);
  assert.equal(textNodes.at(-1).getAttribute("class"), "pitch-label");
});

test("applies themes and line parameters without changing defaults", () => {
  const svg = withFakeDocument(() => createPitchAccent({
    reading: "ひとり",
    pitch: "LHL",
    tailPitch: "L",
    accent: 2,
    theme: "dark",
    lineParams: { stroke: "#ff7a59", strokeWidth: 4, strokeLinecap: "square", strokeLinejoin: "miter" }
  }));
  const line = svg.children.find((child) => child.name === "polyline");
  assert.equal(svg.getAttribute("class"), "pitch-accent pitch-accent--dark");
  assert.equal(line.getAttribute("stroke"), "#ff7a59");
  assert.equal(line.getAttribute("stroke-width"), "4");
  assert.equal(line.getAttribute("stroke-linecap"), "square");
  assert.equal(line.getAttribute("stroke-linejoin"), "miter");
});

test("supports custom theme variables", () => {
  const svg = withFakeDocument(() => createPitchAccent({
    reading: "じかん",
    pitch: "LHH",
    tailPitch: "H",
    theme: { ...PITCH_ACCENT_THEMES.light, lineStroke: "#0057ff", textFill: "#101010" }
  }));
  assert.equal(svg.getAttribute("class"), "pitch-accent");
  assert.equal(svg.getAttribute("style"), "--pitch-line-stroke: #0057ff; --pitch-char-fill: #101010; --pitch-particle-fill: #babac4; --pitch-label-background-fill: #e5e5eb; --pitch-label-fill: #77758e");
});

test("supports custom font variables", () => {
  const svg = withFakeDocument(() => createPitchAccent({
    reading: "ひとり",
    pitch: "LHL",
    tailPitch: "L",
    fontParams: {
      fontFamily: "\"Hiragino Mincho ProN\", serif",
      fontSize: 20,
      fontWeight: 600,
      letterSpacing: "0.02em",
      particleFontSize: 16,
      labelFontSize: "15px",
      labelFontWeight: 700
    }
  }));
  assert.equal(svg.getAttribute("style"), "--pitch-font-family: \"Hiragino Mincho ProN\", serif; --pitch-font-size: 20px; --pitch-font-weight: 600; --pitch-letter-spacing: 0.02em; --pitch-particle-font-size: 16px; --pitch-label-font-size: 15px; --pitch-label-font-weight: 700");
});

test("converts dictionary downstep notation to LH notation", () => {
  assert.deepEqual(fromAccent("じかん", 0), { pitch: "LHH", tailPitch: "H" });
  assert.deepEqual(fromAccent("ひとつ", 2), { pitch: "LHL", tailPitch: "L" });
});

import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

let browser;
let page;
const errors = [];
before(async () => {
  browser = await chromium.launch();
  page = await browser.newPage({ colorScheme: "light" });
  page.on("pageerror", error => errors.push(error.message));
  // Serve only the demo files, without starting a server or exposing local config.
  const files = new Set(["help.html", "app.css", "theme.js", "examples.js", "src/pitch-accent.css", "src/pitch-accent.js"]);
  await page.route("https://demo.test/**", route => {
    const path = new URL(route.request().url()).pathname.slice(1);
    if (!files.has(path)) return route.abort();
    return route.fulfill({ path: fileURLToPath(new URL("../../" + path, import.meta.url)) });
  });
  await page.goto("https://demo.test/help.html");
  assert.deepEqual(errors, []);
});
after(async () => browser?.close());

test("the help page draws matching string and array diagrams and filters kana", async () => {
  const cards = page.locator("#input-grid svg");
  assert.equal(await cards.count(), 8);
  assert.equal(await page.locator("#example-grid svg").count(), 100);
  const diagrams = await cards.evaluateAll(nodes => nodes.map(svg => ({
    width: svg.getBoundingClientRect().width,
    text: svg.textContent,
    points: svg.querySelector("polyline").getAttribute("points")
  })));
  assert.deepEqual(diagrams[0], { width: 76, text: "きゅう", points: "2,3,22,3,48,3,48,30,70,30" });
  assert.deepEqual(diagrams[1], diagrams[0]);
  assert.equal(diagrams[2].text, "ぎゅう");
  assert.equal(diagrams[4].text, "ギュウ");
  assert.equal(diagrams[5].points, "2,30,22,30,48,30,48,3,72,3,72,30,94,30");
  const search = page.locator("#filter");
  await search.fill("ギュウ");
  assert.equal(await cards.count(), 1);
  await search.fill("きゅう");
  assert.equal(await cards.count(), 5);
  await search.clear();
  await page.setViewportSize({ width: 375, height: 800 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
});

test("the bundled CSS respects SVG line parameters, height and inherited fonts", async () => {
  const result = await page.evaluate(async () => {
    const { createPitchAccent } = await import("./src/pitch-accent.js");
    function measure(options) {
      const svg = createPitchAccent({ reading: "きゅ", pitch: "H", ...options });
      document.body.append(svg);
      const line = getComputedStyle(svg.querySelector("polyline"));
      const text = getComputedStyle(svg.querySelector("text"));
      return [svg.getBoundingClientRect().height, text.fontSize, line.stroke, line.strokeWidth,
        line.strokeLinecap, line.strokeLinejoin, line.fill];
    }
    const defaults = measure({ theme: "light" });
    document.documentElement.style.setProperty("--pitch-font-size", "19px");
    const dark = measure({ theme: "dark" });
    const custom = measure({
      theme: "dark", geometry: { height: 48 }, fontParams: { fontSize: 22 },
      lineParams: { stroke: "#ff7a59", strokeWidth: 4, strokeLinecap: "square", strokeLinejoin: "miter", fill: "red" }
    });
    return { defaults, dark, custom };
  });
  assert.deepEqual(result.defaults, [33, "18px", "rgb(178, 176, 214)", "2.5px", "round", "round", "none"]);
  assert.deepEqual(result.dark, [33, "19px", "rgb(203, 199, 255)", "2.5px", "round", "round", "none"]);
  assert.deepEqual(result.custom, [48, "22px", "rgb(255, 122, 89)", "4px", "square", "miter", "rgb(255, 0, 0)"]);
});

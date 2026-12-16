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
  const files = new Set(["index.html", "help.html", "help.css", "help.js", "app.css", "theme.js", "examples.js", "src/pitch-accent.css", "src/pitch-accent.js"]);
  await page.route("https://demo.test/**", route => {
    const path = new URL(route.request().url()).pathname.slice(1);
    if (!files.has(path)) return route.abort();
    return route.fulfill({ path: fileURLToPath(new URL("../../" + path, import.meta.url)) });
  });
  await page.goto("https://demo.test/help.html");
  assert.deepEqual(errors, []);
});
after(async () => browser?.close());

test("homepage accepts LH input and links to the selected lab sample and group", async () => {
  await page.goto("https://demo.test/index.html");
  const svg = page.locator("#hero-demos svg");
  assert.equal(await svg.textContent(), "ｷﾞｭｳ");
  const points = await svg.locator("polyline").getAttribute("points");
  await page.getByRole("button", { name: "ギュウ", exact: true }).click();
  assert.equal(await svg.textContent(), "ギュウ");
  assert.equal(await svg.locator("polyline").getAttribute("points"), points);
  await page.fill("#reading", "きゅう");
  await page.fill("#pattern", "HHL");
  assert.equal(await svg.count(), 0);
  await page.fill("#pattern", "lh");
  assert.equal(await svg.textContent(), "きゅう");
  await page.setViewportSize({ width: 375, height: 800 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.click('a[href="./help.html?sample=half"]');
  assert.equal(await page.textContent("#fixed svg"), "ｷﾞｭｳ");
  await page.goto("https://demo.test/help.html?group=boundaries#examples");
  assert.equal(await page.locator("#groups svg:visible").count(), 8);
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("https://demo.test/help.html");
  assert.deepEqual(errors, []);
});

test("the help page draws matching string and array diagrams and filters kana", async () => {
  const cards = page.locator("#input-grid svg:visible");
  assert.equal(await cards.count(), 8);
  assert.equal(await page.locator("#groups svg").count(), 132);
  assert.equal(await page.locator(".sample-group").count(), 8);
  const diagrams = await cards.evaluateAll(nodes => nodes.map(svg => ({
    width: svg.getBoundingClientRect().width,
    text: svg.textContent,
    points: svg.querySelector("polyline").getAttribute("points")
  })));
  assert.deepEqual(diagrams[0], { width: 76, text: "きゅう", points: "2,3,22,3,48,3,48,30,70,30" });
  assert.deepEqual(diagrams[1], diagrams[0]);
  assert.equal(diagrams[2].text, "ぎゅう");
  assert.equal(diagrams[4].text, "ｷﾞｭｳ");
  assert.equal(diagrams[5].points, "2,30,22,30,48,30,48,3,72,3,72,30,94,30");
  const search = page.locator("#filter");
  await search.fill("ギュウ");
  assert.equal(await cards.count(), 1);
  await search.fill("ｷﾞｭｳ");
  assert.equal(await cards.count(), 1);
  await search.fill("きゅう");
  assert.equal(await cards.count(), 5);
  await search.clear();
  await page.selectOption("#group", "boundaries");
  await search.fill("一ヶ月");
  assert.equal(await page.locator("#groups svg:visible").count(), 2);
  await search.fill("unknown");
  assert.ok(await page.isVisible("#empty"));
  await search.clear();
  await page.selectOption("#group", "");
  await page.setViewportSize({ width: 375, height: 800 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
});

test("fixed grid settings update the SVG and can match the measured layout", async () => {
  await page.selectOption("[name=sample]", "half");
  assert.deepEqual(await page.locator("#fixed text").allTextContents(), ["ｷﾞ", "ｭ", "ｳ"]);
  const measured = await page.textContent("#settings");
  await page.check("#guides");
  await page.locator("#moraWidth").fill("32");
  await page.locator("#height").fill("52");
  await page.locator("#textY").fill("26");
  await page.locator("#highY").fill("6");
  await page.locator("#lowY").fill("46");
  await page.locator("#lineStart").fill("4");
  assert.equal(await page.getAttribute("#fixed svg.show-guides", "viewBox"), "0 0 100 52");
  assert.equal(await page.getAttribute("#fixed text", "y"), "26");
  assert.equal(await page.getAttribute("#fixed polyline", "points"), "4,6,28,6,64,6,64,46,92,46");
  assert.equal(await page.textContent("#settings"), measured);
  assert.match(await page.textContent("#fixed-settings"), /"moraWidth": 32/);
  await page.click("#use-measured");
  assert.equal(await page.textContent("#fixed-settings"), await page.textContent("#settings"));
  await page.click("#reset-grid");
  assert.equal(await page.getAttribute("#fixed svg", "viewBox"), "0 0 76 33");
  await page.selectOption("[name=sample]", "full");
  assert.equal(await page.textContent("#fixed svg"), "ギュウ");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test("measured previews leave room for text, thick strokes and wide labels", async () => {
  await page.setViewportSize({ width: 375, height: 800 });
  const failures = await page.evaluate(() => {
    const form = document.getElementById("controls");
    const failures = [];
    for (const [sample, face, decoration] of [
      ["kana", "sans", "plain"], ["loan", "serif", "under"], ["latin", "round", "outline"],
      ["ipa", "mono", "dashed"], ["long", "sans", "heavy"]
    ]) {
      for (const size of [12, 18, 24, 32, 48]) {
        for (const [name, value] of Object.entries({ sample, face, size, decoration })) {
          form.elements[name].value = value;
        }
        form.dispatchEvent(new Event("input"));
        const svg = document.querySelector("#measured svg");
        const line = svg.querySelector("polyline");
        const lineBox = line.getBBox();
        const radius = parseFloat(getComputedStyle(line).strokeWidth) / 2;
        const labels = [...svg.querySelectorAll("text")];
        const cell = (svg.viewBox.baseVal.width - 4) / labels.length;
        labels.forEach((label, index) => {
          const box = label.getBBox();
          if (box.x < index * cell + radius || box.x + box.width > (index + 1) * cell - radius ||
            box.y < lineBox.y + radius || box.y + box.height > lineBox.y + lineBox.height - radius) {
            failures.push([sample, face, size, label.textContent]);
          }
        });
      }
    }
    return failures;
  });
  assert.deepEqual(failures, []);
  assert.ok(await page.isVisible("#measured-stats + .scroll-hint"));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.click('button[type="reset"]');
  await page.waitForFunction(() => document.getElementById("size-value").value === "18px");
  assert.equal(await page.isChecked("#guides"), false);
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

import { groups, renderPitch } from "./examples.js";
import { createPitchAccent, expandPitchForReading, splitMoras, KANSHUDO_GEOMETRY } from "./src/pitch-accent.js";

const byId = id => document.getElementById(id);
const samples = {
  kana: { reading: "がっきゅう", pitch: "LHLH" },
  half: { reading: "ｷﾞｭｳ", pitch: "HL" },
  full: { reading: "ギュウ", pitch: "HL" },
  loan: { reading: "ティッシュ", pitch: "HLL" },
  latin: { reading: ["kyo", "u"], pitch: "HL" },
  ipa: { reading: ["tɕi", "kʲɯː"], pitch: "LH" },
  long: { reading: "ティーパーティー", pitch: "LHHLLH" }
};
const faces = {
  sans: '"Hiragino Sans", "Noto Sans JP", "Yu Gothic", sans-serif',
  serif: '"Hiragino Mincho ProN", "Noto Serif JP", "Yu Mincho", serif',
  round: '"Hiragino Maru Gothic ProN", "M PLUS Rounded 1c", ui-rounded, sans-serif',
  mono: 'Menlo, Consolas, monospace'
};
const decorations = {
  under: "text-decoration: underline",
  outline: "fill: none; stroke: var(--pitch-char-fill); stroke-width: 1px"
};
const form = byId("controls");
const params = new URLSearchParams(location.search);
const initialSample = params.get("sample");
if (Object.hasOwn(samples, initialSample)) form.elements.sample.value = initialSample;
const sliders = {};
for (const [name, label, min, max] of [
  ["moraWidth", "Cell width", 10, 160],
  ["height", "Height", 18, 128],
  ["textY", "Text center", 0, 128],
  ["highY", "High line", 0, 128],
  ["lowY", "Low line", 1, 128],
  ["lineStart", "End padding", 0, 16]
]) {
  const field = element("label", label);
  const input = document.createElement("input");
  const value = document.createElement("output");
  input.type = "range";
  Object.assign(input, { id: name, name, min, max, defaultValue: KANSHUDO_GEOMETRY[name] });
  input.setAttribute("form", "controls");
  value.htmlFor.add(name);
  field.append(value, input);
  byId("sliders").append(field);
  sliders[name] = input;
}

function fixedGeometry() {
  const { height, moraWidth, highY, lowY, textY, lineStart } = sliders;
  lowY.min = 1;
  textY.max = lowY.max = height.value;
  highY.max = lowY.valueAsNumber - 1;
  lowY.min = highY.valueAsNumber + 1;
  lineStart.max = Math.floor(moraWidth.valueAsNumber / 2) - 1;
  const grid = {};
  for (const [name, input] of Object.entries(sliders)) {
    grid[name] = input.valueAsNumber;
    input.previousElementSibling.value = input.value + "px";
  }
  const center = grid.moraWidth / 2;
  return { ...grid, textX: center, normalEndInset: center - grid.lineStart, transitionEndInset: center };
}

function setGrid(geometry) {
  for (const [name, input] of Object.entries(sliders)) {
    if (name === "lowY") input.min = 1;
    input.max = Math.max(geometry[name], input.max);
    input.value = geometry[name];
  }
  drawLab();
}

let measured;
byId("use-measured").addEventListener("click", () => setGrid(measured));
byId("reset-grid").addEventListener("click", () => setGrid(KANSHUDO_GEOMETRY));

function drawLab() {
  const { sample, face, weight, decoration, size } = Object.fromEntries(new FormData(form));
  const fontSize = Number(size);
  byId("size-value").value = size + "px";
  const strokeWidth = decoration === "heavy" ? 7 : 2.5;
  const options = {
    ...samples[sample],
    fontParams: { fontFamily: faces[face], fontSize, fontWeight: Number(weight) },
    lineParams: { strokeWidth, stroke: getComputedStyle(form).getPropertyValue("--accent").trim() }
  };
  if (decoration === "dashed") options.lineParams.strokeDasharray = "5 5";
  const css = decorations[decoration];
  function preview(id, geometry) {
    const svg = createPitchAccent({ ...options, geometry });
    if (css) svg.querySelectorAll(".pitch-char").forEach(node => node.setAttribute("style", css));
    if (byId("guides").checked) {
      svg.style.setProperty("--cell", geometry.moraWidth + "px");
      svg.classList.add("show-guides");
    }
    byId(id).replaceChildren(svg);
    return svg;
  }
  const grid = fixedGeometry();
  const fixed = preview("fixed", grid);
  const boxes = [...fixed.querySelectorAll("text")].map(text => {
    const { x, y, width, height } = text.getBBox();
    const center = text.x.baseVal[0].value;
    return { y, height, reach: Math.max(center - x, x + width - center), width };
  });
  const widest = Math.max(...boxes.map(box => box.width));
  const top = Math.min(...boxes.map(box => box.y));
  const bottom = Math.max(...boxes.map(box => box.y + box.height));
  const extra = decoration === "under" ? Math.ceil(fontSize / 5) : decoration === "outline" ? 1 : 0;
  const margin = Math.ceil(strokeWidth / 2) + 2;
  const half = Math.ceil(Math.max(...boxes.map(box => box.reach))) + margin + 2;
  const height = Math.ceil(bottom - top) + 4 * margin + extra;
  measured = {
    moraWidth: half * 2, height, textY: Math.ceil(grid.textY - top) + 2 * margin,
    highY: margin, lowY: height - margin,
    lineStart: margin, textX: half, normalEndInset: half - margin, transitionEndInset: half
  };
  preview("measured", measured);
  updateScrollHint();
  const description = (width, height) => width + "px cells · " + height + "px tall";
  byId("fixed-stats").textContent = description(grid.moraWidth, grid.height);
  byId("measured-stats").textContent = description(half * 2, height);
  const risks = [];
  if (widest > grid.moraWidth) risks.push("The widest text exceeds a fixed cell by " + Math.ceil(widest - grid.moraWidth) + "px.");
  if (top < grid.highY + strokeWidth / 2 || bottom + extra > grid.lowY - strokeWidth / 2) risks.push("Text may touch the pitch line.");
  if (strokeWidth / 2 > Math.min(grid.lineStart, grid.highY, grid.height - grid.lowY)) risks.push("The stroke extends outside the fixed SVG.");
  if (decoration === "under") risks.push("An underline can look like a second low pitch.");
  if (decoration === "dashed") risks.push("A gap can hide part of a vertical step.");
  byId("diagnosis").textContent = risks.join(" ") || "Text bounds fit the fixed grid.";
  const snippet = geometry => "const svg = createPitchAccent(" + JSON.stringify({ ...options, geometry }, null, 2) + ");"
    + (css ? '\nsvg.querySelectorAll(".pitch-char").forEach(node => node.style.cssText = "' + css + '");' : "");
  byId("fixed-settings").textContent = snippet(grid);
  byId("settings").textContent = snippet(measured);
}

form.addEventListener("input", drawLab);
byId("sliders").addEventListener("input", drawLab);
byId("guides").addEventListener("change", drawLab);
new MutationObserver(drawLab).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
function updateScrollHint() {
  for (const target of document.querySelectorAll(".stage")) {
    const scrollable = target.scrollWidth > target.clientWidth;
    target.parentElement.querySelector(".scroll-hint").hidden = !scrollable;
    target.tabIndex = scrollable ? 0 : -1;
  }
}
const observer = new ResizeObserver(updateScrollHint);
document.querySelectorAll(".stage").forEach(stage => observer.observe(stage));
form.addEventListener("reset", () => requestAnimationFrame(() => setGrid(KANSHUDO_GEOMETRY)));
form.addEventListener("submit", event => event.preventDefault());
drawLab();
document.fonts.ready.then(drawLab);
document.fonts.addEventListener("loadingdone", drawLab);

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function card(example, id) {
  const { word, reading, pitch, tailPitch, particle, accent, meaning } = example;
  const article = element("article", "", "example-card");
  article.append(element("h4", word));
  if (id === "input") {
    const input = JSON.stringify(reading) + (particle ? " + " + JSON.stringify(particle) : "");
    article.append(element("code", input));
  }
  const diagram = document.createElement("div");
  renderPitch(diagram, example);
  const moras = splitMoras(reading);
  const expanded = expandPitchForReading(reading, pitch);
  const contour = pitch + (tailPitch ? " → " + tailPitch : "");
  const detail = [contour];
  if (expanded.pitch !== pitch) detail.push(expanded.pitch + " on cells");
  if (accent !== undefined) detail.push("accent " + accent);
  const readingText = element("p", moras.map(mora => mora === " " ? "␣" : mora).join(" · "), "moras");
  article.append(diagram, readingText, element("p", detail.join(" · "), "details"), element("p", meaning));
  return article;
}

const search = byId("filter");
const select = byId("group");
const searchable = text => splitMoras(text).join("").normalize("NFKC").toLowerCase();
const catalogue = groups.map(({ id, title, note, items }) => {
  select.add(new Option(title + " (" + items.length + ")", id));
  const section = element("section", "", "sample-group");
  section.id = id + "-examples";
  const grid = element("div", "", "example-grid");
  grid.id = id + "-grid";
  section.append(element("h3", title), element("p", note), grid);
  byId("groups").append(section);
  const entries = items.map(item => {
    const node = card(item, id);
    grid.append(node);
    const text = searchable([title, item.word, splitMoras(item.reading).join(""), item.pitch,
      item.meaning, item.particle, item.accent === undefined ? "" : "accent " + item.accent].join(" "));
    return { node, text };
  });
  return { id, section, entries };
});
const total = catalogue.reduce((sum, group) => sum + group.entries.length, 0);
function filter() {
  const query = searchable(search.value.trim());
  let visible = 0;
  for (const { id, section, entries } of catalogue) {
    const before = visible;
    for (const { node, text } of entries) {
      node.hidden = Boolean(select.value && select.value !== id) || !text.includes(query);
      if (!node.hidden) visible++;
    }
    section.hidden = visible === before;
  }
  byId("empty").hidden = visible > 0;
  byId("example-count").textContent = visible + " of " + total + " examples";
}
search.addEventListener("input", filter);
select.addEventListener("change", filter);
if (groups.some(group => group.id === params.get("group"))) select.value = params.get("group");
filter();

/**
 * A dependency-free renderer for the binary pitch diagrams used by Kanshudo.
 *
 * `pitch` contains one L/H value per mora. `tailPitch` controls the endpoint
 * immediately after the word; it is useful for showing a following particle.
 */
const SVG_NS = "http://www.w3.org/2000/svg";
const SMALL_KANA = new Set(["ぁ", "ぃ", "ぅ", "ぇ", "ぉ", "ゃ", "ゅ", "ょ", "ゎ", "ゕ", "ゖ", "ァ", "ィ", "ゥ", "ェ", "ォ", "ャ", "ュ", "ョ", "ヮ", "ヵ", "ヶ"]);

export const KANSHUDO_GEOMETRY = Object.freeze({
  moraWidth: 24,
  textX: 12,
  textY: 18,
  highY: 3,
  lowY: 30,
  height: 33,
  lineStart: 2,
  normalEndInset: 10,
  transitionEndInset: 12,
  labelWidth: 28,
  labelXOffset: 16,
  labelY: 18,
  labelRx: 10,
  labelRy: 10
});

export const PITCH_ACCENT_THEMES = Object.freeze({
  light: Object.freeze({
    lineStroke: "#b2b0d6",
    textFill: "#000000",
    particleFill: "#babac4",
    labelBackgroundFill: "#e5e5eb",
    labelFill: "#77758e"
  }),
  dark: Object.freeze({
    lineStroke: "#cbc7ff",
    textFill: "#f8f7ff",
    particleFill: "#a8a4bd",
    labelBackgroundFill: "#d9d6f3",
    labelFill: "#28263a"
  })
});

const THEME_VARIABLES = Object.freeze({
  lineStroke: "--pitch-line-stroke",
  textFill: "--pitch-char-fill",
  particleFill: "--pitch-particle-fill",
  labelBackgroundFill: "--pitch-label-background-fill",
  labelFill: "--pitch-label-fill"
});

const FONT_PARAM_VARIABLES = Object.freeze({
  fontFamily: "--pitch-font-family",
  fontSize: "--pitch-font-size",
  fontWeight: "--pitch-font-weight",
  fontStyle: "--pitch-font-style",
  letterSpacing: "--pitch-letter-spacing",
  particleFontSize: "--pitch-particle-font-size",
  particleFontWeight: "--pitch-particle-font-weight",
  labelFontSize: "--pitch-label-font-size",
  labelFontWeight: "--pitch-label-font-weight"
});

const LENGTH_FONT_PARAMS = new Set(["fontSize", "letterSpacing", "particleFontSize", "labelFontSize"]);

const LINE_PARAM_ATTRIBUTES = Object.freeze({
  stroke: "stroke",
  strokeWidth: "stroke-width",
  strokeLinecap: "stroke-linecap",
  strokeLinejoin: "stroke-linejoin",
  strokeOpacity: "stroke-opacity",
  strokeDasharray: "stroke-dasharray",
  strokeDashoffset: "stroke-dashoffset",
  fill: "fill"
});

function svgElement(name, attributes = {}) {
  const element = document.createElementNS(SVG_NS, name);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  return element;
}

function normalizePitch(pitch) {
  const normalized = Array.isArray(pitch) ? pitch.join("") : String(pitch ?? "");
  if (!/^[LH]+$/.test(normalized)) throw new TypeError("pitch must contain one or more L/H values");
  return normalized;
}

function resolveGeometry(geometry) {
  return { ...KANSHUDO_GEOMETRY, ...(geometry ?? {}) };
}

function themeClass(theme) {
  if (theme === undefined || theme === null) return "pitch-accent";
  if (theme === "light") return "pitch-accent pitch-accent--light";
  if (theme === "dark") return "pitch-accent pitch-accent--dark";
  if (typeof theme === "object") return "pitch-accent";
  throw new TypeError("theme must be light, dark, or a theme object");
}

function themeStyle(theme) {
  return theme && typeof theme === "object" ? variableStyle(theme, THEME_VARIABLES) : "";
}

function fontStyle(fontParams) {
  return variableStyle(fontParams, FONT_PARAM_VARIABLES, (key, value) => {
    if (LENGTH_FONT_PARAMS.has(key) && typeof value === "number") return `${value}px`;
    return value;
  });
}

function variableStyle(source, variables, transform = (key, value) => value) {
  if (!source || typeof source !== "object") return "";
  return Object.entries(variables)
    .filter(([key]) => source[key] !== undefined)
    .map(([key, variable]) => `${variable}: ${transform(key, source[key])}`)
    .join("; ");
}

function combineStyles(...styles) {
  return styles.filter(Boolean).join("; ");
}

function lineAttributes(lineParams = {}) {
  const attributes = {};
  for (const [key, attribute] of Object.entries(LINE_PARAM_ATTRIBUTES)) {
    if (lineParams[key] !== undefined) attributes[attribute] = lineParams[key];
  }
  return attributes;
}

function normalizeReading(text) {
  // NFC composes combining marks without widening half-width kana.
  return String(text)
    .replace(/([\uFF66-\uFF9D])[\u3099゛]/gu, "$1ﾞ")
    .replace(/([\uFF66-\uFF9D])[\u309A゜]/gu, "$1ﾟ")
    .replace(/([ぁ-ゖァ-ヺ])ﾞ/gu, "$1\u3099")
    .replace(/([ぁ-ゖァ-ヺ])ﾟ/gu, "$1\u309A")
    .replace(/([\p{Script=Hiragana}\p{Script=Katakana}])([゛゜])/gu,
      (_, kana, mark) => kana + (mark === "゛" ? "\u3099" : "\u309A"))
    .normalize("NFC");
}

// Keep combining marks with their base even when Unicode has no composed form.
function cells(text) {
  return text.match(/[\uFF66-\uFF9D][ﾞﾟ]?\p{M}*|\P{M}\p{M}*|\p{M}+/gu) ?? [];
}

// Each inner array holds the display cells that share one pitch value.
function moraCells(reading) {
  if (Array.isArray(reading)) {
    return reading.map(entry => {
      const text = normalizeReading(entry);
      // Explicit labels such as ["ka", "ri"] still occupy one cell each.
      return /^[\p{Script=Hiragana}\p{Script=Katakana}ーｰﾞﾟ\p{M}]+$/u.test(text) ? cells(text) : [text];
    });
  }
  const moras = [];
  for (const cell of cells(normalizeReading(reading))) {
    // Fold only for classification. Keep the original glyphs in the cell.
    if (SMALL_KANA.has(cell[0].normalize("NFKC")) && moras.length) moras.at(-1).push(cell);
    else moras.push([cell]);
  }
  return moras;
}

/** Small kana share a mora with the preceding kana. っ and ー keep their own pitch. */
export function splitMoras(reading) {
  return moraCells(reading).map(mora => mora.join(""));
}

export function displayUnitsForReading(reading) {
  return moraCells(reading).flat();
}

export function expandPitchForReading(reading, pitch) {
  const values = normalizePitch(pitch);
  const moras = moraCells(reading);
  if (moras.length !== values.length) {
    throw new RangeError(`reading has ${moras.length} mora(s), but pitch has ${values.length} value(s)`);
  }
  return {
    units: moras.flat(),
    pitch: moras.map((mora, index) => values[index].repeat(mora.length)).join("")
  };
}

/** Build an LH sequence from standard Japanese dictionary downstep notation. */
export function fromAccent(reading, accent) {
  const count = splitMoras(reading).length;
  const downstep = Number(accent);
  if (!Number.isInteger(downstep) || downstep < 0 || downstep > count) {
    throw new RangeError(`accent must be an integer from 0 to ${count}`);
  }
  if (downstep === 0) return { pitch: `L${"H".repeat(Math.max(0, count - 1))}`, tailPitch: "H" };
  if (downstep === 1) return { pitch: `H${"L".repeat(Math.max(0, count - 1))}`, tailPitch: "L" };
  return { pitch: `L${"H".repeat(downstep - 1)}${"L".repeat(count - downstep)}`, tailPitch: "L" };
}

/**
 * Returns the precise polyline used by the reference diagrams. At each
 * transition the line reaches 12 units past the mora centre; otherwise a
 * mora ends 10 units past its centre. This is what creates the shaped steps.
 */
export function pointsForPitch(pitch, tailPitch, geometry) {
  const graph = resolveGeometry(geometry);
  const values = normalizePitch(pitch);
  const tail = tailPitch ?? values.at(-1);
  if (tail !== "L" && tail !== "H") throw new TypeError("tailPitch must be L or H");
  const y = (value) => value === "H" ? graph.highY : graph.lowY;
  const points = [[graph.lineStart, y(values[0])]];

  for (let index = 0; index < values.length; index += 1) {
    const next = index === values.length - 1 ? tail : values[index + 1];
    const changes = next !== values[index];
    const endX = index * graph.moraWidth + graph.textX +
      (changes ? graph.transitionEndInset : graph.normalEndInset);
    points.push([endX, y(values[index])]);
    if (changes) points.push([endX, y(next)]);
  }
  return points.map(([x, yValue]) => `${x},${yValue}`).join(",");
}

/** Create a Kanshudo-compatible SVG pitch diagram. */
export function createPitchAccent({ reading, pitch, tailPitch, accent, particle = "", ariaLabel, geometry, lineParams, theme, fontParams } = {}) {
  const graph = resolveGeometry(geometry);
  const values = normalizePitch(pitch);
  const visual = expandPitchForReading(reading, values);
  const particleUnits = displayUnitsForReading(particle);
  const wordUnitCount = visual.units.length;
  const shown = [...visual.units, ...particleUnits];
  const extendedPitch = visual.pitch + (particle ? String(tailPitch ?? values.at(-1)).repeat(particleUnits.length) : "");
  const finalTail = particle ? (tailPitch ?? values.at(-1)) : tailPitch;
  const width = shown.length * graph.moraWidth + (accent === undefined || accent === null ? 4 : graph.labelWidth);
  const svgAttributes = {
    class: themeClass(theme),
    viewBox: `0 0 ${width} ${graph.height}`,
    width,
    height: graph.height,
    role: "img",
    "aria-label": ariaLabel ?? `${visual.units.join("")}: ${values}`
  };
  const style = combineStyles(themeStyle(theme), fontStyle(fontParams));
  if (style) svgAttributes.style = style;
  const svg = svgElement("svg", svgAttributes);

  shown.forEach((mora, index) => {
    const text = svgElement("text", { x: graph.textX + index * graph.moraWidth, y: graph.textY, class: index < wordUnitCount ? "pitch-char" : "pitch-particle" });
    text.textContent = mora;
    svg.append(text);
  });
  svg.append(svgElement("polyline", { points: pointsForPitch(extendedPitch, finalTail, graph), class: "pitch-line", ...lineAttributes(lineParams) }));

  if (accent !== undefined && accent !== null) {
    const x = shown.length * graph.moraWidth + graph.labelXOffset;
    svg.append(svgElement("ellipse", { cx: x, cy: graph.labelY, rx: graph.labelRx, ry: graph.labelRy, class: "pitch-label-background" }));
    const label = svgElement("text", { x, y: graph.labelY, class: "pitch-label" });
    label.textContent = accent;
    svg.append(label);
  }
  return svg;
}

/** Replace each `[data-pitch-accent]` placeholder below a supplied root. */
export function mountPitchAccents(root = document) {
  root.querySelectorAll("[data-pitch-accent]").forEach((node) => {
    const config = JSON.parse(node.dataset.pitchAccent);
    node.replaceChildren(createPitchAccent(config));
  });
}

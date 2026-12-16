# Japanese pitch-accent visualization library

A zero-dependency SVG renderer for binary Japanese pitch accent. It recreates the measurements and SVG line construction used in the [Kanshudo pitch-accent guide](https://www.kanshudo.com/howto/pitch): 33px-tall diagrams, 24px mora spacing, y=3/y=30 pitch levels, and rounded 2.5px lavender transitions.

[Try a reading](https://ganqqwerty.github.io/jp-pitch-accent-visualization-library/) · [Typography lab](https://ganqqwerty.github.io/jp-pitch-accent-visualization-library/help.html) · [132 examples](https://ganqqwerty.github.io/jp-pitch-accent-visualization-library/help.html#examples) · [Repository](https://github.com/ganqqwerty/jp-pitch-accent-visualization-library)

## Quick start

```sh
npm install jp-pitch-accent-visualization-library
```

```js
import { createPitchAccent } from "jp-pitch-accent-visualization-library";
import "jp-pitch-accent-visualization-library/style.css";

document.body.append(createPitchAccent({
  reading: "ひとり",
  pitch: "LHL",
  tailPitch: "L",
  accent: 2,
  lineParams: {
    stroke: "#ff7a59",
    strokeWidth: 4,
    strokeLinecap: "square",
    strokeLinejoin: "miter"
  },
  fontParams: {
    fontFamily: "\"Hiragino Sans\", \"Noto Sans JP\", sans-serif",
    fontSize: 20,
    fontWeight: 600,
    labelFontSize: "15px"
  },
  geometry: {
    height: 40, highY: 4, lowY: 36, textY: 20, labelY: 20
  }
}));
```

`pitch` contains one L/H value for each mora. `tailPitch` controls the pitch just after the word, including any following particle.

Use `{ reading: "きゅう", pitch: "HL" }` or `{ reading: ["きゅ", "う"], pitch: "HL" }`. Both draw three cells. The line stays high across き and ゅ, then drops before う. Each array entry sets one mora boundary. Non-kana labels such as `["ka", "ri"]` keep one cell per entry.

The renderer preserves half-width kana in words and particles. For example, `"ｷﾞｭｳ"` has the same two morae as `"ギュウ"` and displays three cells, `ｷﾞ`, `ｭ` and `ｳ`. The voicing mark stays with its base. The fixed grid still uses equal cell widths. Small っ, long vowel marks ー and ん each take their own pitch.

Customization:

- `theme`: omit it to inherit the page theme, pass `"light"` or `"dark"` to force a diagram theme, or pass an object with `lineStroke`, `textFill`, `particleFill`, `labelBackgroundFill`, and `labelFill`.
- `lineParams`: optional SVG line attributes: `stroke`, `strokeWidth`, `strokeLinecap`, `strokeLinejoin`, `strokeOpacity`, `strokeDasharray`, `strokeDashoffset`, and `fill`.
- `fontParams`: optional text styling values: `fontFamily`, `fontSize`, `fontWeight`, `fontStyle`, `letterSpacing`, `particleFontSize`, `particleFontWeight`, `labelFontSize`, and `labelFontWeight`.
- `geometry`: optional graph-shape overrides such as `highY`, `lowY`, `moraWidth`, `lineStart`, `normalEndInset`, and `transitionEndInset`.

Font parameters are implemented as CSS variables. Override them globally when a whole app should use the same typography:

```css
:root {
  --pitch-font-family: "Hiragino Sans", "Noto Sans JP", sans-serif;
  --pitch-font-size: 20px;
  --pitch-font-weight: 600;
  --pitch-label-font-size: 15px;
}
```

If you change font size significantly, also review `geometry` values such as `height`, `textY`, `labelY`, `highY`, and `lowY`. The default geometry stays Kanshudo-compatible.

In the [typography lab](https://ganqqwerty.github.io/jp-pitch-accent-visualization-library/help.html?sample=half), choose a font and turn on cell boundaries. Adjust the fixed grid or select **Use measured values**. Open **Show fixed and measured settings** to copy the options. The demo measures text in your browser. The library uses the geometry you pass in.

## Package imports

When used as an installed package, import the library and stylesheet like this:

```ts
import { createPitchAccent, type CreatePitchAccentOptions } from "jp-pitch-accent-visualization-library";
import "jp-pitch-accent-visualization-library/style.css";
```

The package includes TypeScript declarations and exports a dependency-free jQuery adapter:

```ts
import { installPitchAccentPlugin } from "jp-pitch-accent-visualization-library/jquery";
```

See [docs/integrations.md](./docs/integrations.md) for TypeScript, jQuery, React, and Angular usage examples.

## Local development

Run `npm ci`, then `npm run verify`. Run `npx playwright install chromium --only-shell` once before `npm run test:browser`. Use `npm run serve` and open `http://localhost:4173/` to try the demo.

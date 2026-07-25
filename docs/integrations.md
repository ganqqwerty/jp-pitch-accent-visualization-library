# Integration guide

Import the JavaScript module and CSS once in your app:

```ts
import { createPitchAccent, type CreatePitchAccentOptions } from "jp-pitch-accent-visualization-library";
import "jp-pitch-accent-visualization-library/style.css";
```

If you are using the repository directly instead of an installed package, import from `./src/pitch-accent.js` and `./src/pitch-accent.css`.

## TypeScript

The package ships TypeScript declarations through `src/pitch-accent.d.ts` and the package `exports` map. No wrapper package is required.

```ts
import {
  createPitchAccent,
  fromAccent,
  type CreatePitchAccentOptions
} from "jp-pitch-accent-visualization-library";

const options: CreatePitchAccentOptions = {
  reading: "ひとり",
  ...fromAccent("ひとり", 2),
  accent: 2,
  theme: "dark",
  lineParams: {
    stroke: "#ff7a59",
    strokeWidth: 4
  },
  fontParams: {
    fontFamily: "\"Hiragino Sans\", \"Noto Sans JP\", sans-serif",
    fontSize: 20,
    fontWeight: 600,
    labelFontSize: "15px"
  }
};

const svg: SVGSVGElement = createPitchAccent(options);
document.querySelector("#pitch")?.replaceChildren(svg);
```

Run `npm run typecheck` in this repo to verify the declarations.

## Fonts and sizes

The default font settings reproduce the Kanshudo-style diagrams:

```css
--pitch-font-family: Avenir, "Helvetica Neue", "Noto Sans", "Noto Sans CJK JP", Helvetica, Arial, sans-serif;
--pitch-font-size: 18px;
--pitch-font-weight: 400;
```

Set CSS variables globally when every diagram should follow your design system:

```css
:root {
  --pitch-font-family: "Hiragino Sans", "Noto Sans JP", sans-serif;
  --pitch-font-size: 20px;
  --pitch-font-weight: 600;
  --pitch-label-font-size: 15px;
}
```

Use `fontParams` for a single diagram:

```ts
createPitchAccent({
  reading: "こうじょう",
  pitch: "LHHL",
  tailPitch: "L",
  accent: 3,
  fontParams: {
    fontFamily: "\"Hiragino Mincho ProN\", \"Yu Mincho\", serif",
    fontSize: 19,
    fontWeight: 500
  }
});
```

Useful presets:

```ts
const mincho = {
  fontFamily: "\"Hiragino Mincho ProN\", \"Yu Mincho\", \"Noto Serif CJK JP\", serif",
  fontSize: 19,
  fontWeight: 500
};

const largeStudyCard = {
  fontParams: {
    fontSize: 22,
    fontWeight: 600,
    labelFontSize: 16,
    labelFontWeight: 700
  },
  geometry: {
    height: 40,
    textY: 21,
    labelY: 21,
    highY: 4,
    lowY: 35,
    labelRx: 11,
    labelRy: 11,
    labelWidth: 32
  }
};
```

Changing font size does not automatically change graph geometry. For large or compact text, adjust `height`, `textY`, `labelY`, `highY`, and `lowY` deliberately so the line remains balanced around the glyphs.

## jQuery

The jQuery integration is dependency-free. You provide your own jQuery instance and register the plugin:

```ts
import $ from "jquery";
import { installPitchAccentPlugin } from "jp-pitch-accent-visualization-library/jquery";
import "jp-pitch-accent-visualization-library/style.css";

installPitchAccentPlugin($);

$("#pitch").pitchAccent({
  reading: "ひとり",
  pitch: "LHL",
  tailPitch: "L",
  accent: 2
});
```

You can also pass a function when each matched element needs different data:

```ts
$(".pitch").pitchAccent(function () {
  return JSON.parse(this.dataset.pitchAccent || "{}");
});
```

## React

Use a ref and update the DOM node in an effect. Do not call `createPitchAccent` during render, because it creates real DOM nodes.

```tsx
import { useEffect, useRef } from "react";
import {
  createPitchAccent,
  type CreatePitchAccentOptions
} from "jp-pitch-accent-visualization-library";
import "jp-pitch-accent-visualization-library/style.css";

export function PitchAccent({ options }: { options: CreatePitchAccentOptions }) {
  const hostRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    hostRef.current?.replaceChildren(createPitchAccent(options));
    return () => hostRef.current?.replaceChildren();
  }, [options]);

  return <span ref={hostRef} />;
}
```

Usage:

```tsx
<PitchAccent options={{ reading: "ひとり", pitch: "LHL", tailPitch: "L", accent: 2 }} />
```

For server-rendered React apps, render this component only on the client or keep the effect guarded by normal client-only rendering rules.

## Angular

Create a directive that owns the host element and replaces its children when the input changes:

```ts
import { Directive, ElementRef, Input, OnChanges } from "@angular/core";
import {
  createPitchAccent,
  type CreatePitchAccentOptions
} from "jp-pitch-accent-visualization-library";

@Directive({
  selector: "[pitchAccent]",
  standalone: true
})
export class PitchAccentDirective implements OnChanges {
  @Input({ required: true }) pitchAccent!: CreatePitchAccentOptions;

  constructor(private readonly element: ElementRef<HTMLElement>) {}

  ngOnChanges(): void {
    this.element.nativeElement.replaceChildren(createPitchAccent(this.pitchAccent));
  }
}
```

Add the CSS once globally, for example in `styles.css`:

```css
@import "jp-pitch-accent-visualization-library/style.css";
```

Usage:

```html
<span [pitchAccent]="{ reading: 'ひとり', pitch: 'LHL', tailPitch: 'L', accent: 2 }"></span>
```

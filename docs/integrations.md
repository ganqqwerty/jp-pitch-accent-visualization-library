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
  }
};

const svg: SVGSVGElement = createPitchAccent(options);
document.querySelector("#pitch")?.replaceChildren(svg);
```

Run `npm run typecheck` in this repo to verify the declarations.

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

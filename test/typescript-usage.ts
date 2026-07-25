import {
  PITCH_ACCENT_THEMES,
  createPitchAccent,
  fromAccent,
  pointsForPitch,
  type CreatePitchAccentOptions
} from "../src/pitch-accent.js";
import { installPitchAccentPlugin } from "../integrations/jquery.js";

const baseOptions: CreatePitchAccentOptions = {
  reading: "ひとり",
  ...fromAccent("ひとり", 2),
  accent: 2,
  theme: PITCH_ACCENT_THEMES.dark,
  lineParams: {
    stroke: "#ff7a59",
    strokeWidth: 4,
    strokeLinecap: "round",
    strokeLinejoin: "round"
  },
  geometry: {
    highY: 4,
    lowY: 29
  },
  fontParams: {
    fontFamily: "\"Hiragino Sans\", \"Noto Sans JP\", sans-serif",
    fontSize: 20,
    fontWeight: 600,
    labelFontSize: "15px"
  }
};

const diagram: SVGSVGElement = createPitchAccent(baseOptions);
document.body.append(diagram);

const polyline: string = pointsForPitch(["L", "H", "L"], "L");
console.log(polyline);

const fakeJQuery = { fn: {} };
installPitchAccentPlugin(fakeJQuery);

type RefObject<T> = { current: T | null };

function renderReactStyle(hostRef: RefObject<HTMLSpanElement>, options: CreatePitchAccentOptions): void {
  hostRef.current?.replaceChildren(createPitchAccent(options));
}

class PitchAccentDirective {
  pitchAccent!: CreatePitchAccentOptions;

  constructor(private readonly element: { nativeElement: HTMLElement }) {}

  ngOnChanges(): void {
    this.element.nativeElement.replaceChildren(createPitchAccent(this.pitchAccent));
  }
}

renderReactStyle({ current: document.createElement("span") }, baseOptions);
new PitchAccentDirective({ nativeElement: document.createElement("span") }).ngOnChanges();

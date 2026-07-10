import type { CreatePitchAccentOptions } from "../src/pitch-accent.js";

export type JQueryPitchAccentOptions =
  | CreatePitchAccentOptions
  | ((this: Element, element: Element) => CreatePitchAccentOptions);

export interface JQueryLike {
  fn: Record<string, unknown>;
}

export function installPitchAccentPlugin<T extends JQueryLike>($: T): T;

declare global {
  interface JQuery {
    pitchAccent(options: JQueryPitchAccentOptions): this;
  }
}

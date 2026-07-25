export type PitchValue = "L" | "H";
export type PitchPattern = string | readonly PitchValue[];
export type PitchReading = string | readonly string[];
export type PitchAccentThemeName = "light" | "dark";

export interface PitchAccentGeometry {
  moraWidth?: number;
  textX?: number;
  textY?: number;
  highY?: number;
  lowY?: number;
  height?: number;
  lineStart?: number;
  normalEndInset?: number;
  transitionEndInset?: number;
  labelWidth?: number;
  labelXOffset?: number;
  labelY?: number;
  labelRx?: number;
  labelRy?: number;
}

export interface PitchAccentTheme {
  lineStroke?: string;
  textFill?: string;
  particleFill?: string;
  labelBackgroundFill?: string;
  labelFill?: string;
}

export interface PitchAccentLineParams {
  stroke?: string;
  strokeWidth?: number | string;
  strokeLinecap?: "butt" | "round" | "square" | string;
  strokeLinejoin?: "arcs" | "bevel" | "miter" | "miter-clip" | "round" | string;
  strokeOpacity?: number | string;
  strokeDasharray?: string;
  strokeDashoffset?: number | string;
  fill?: string;
}

export interface PitchAccentFontParams {
  fontFamily?: string;
  fontSize?: number | string;
  fontWeight?: number | string;
  fontStyle?: string;
  letterSpacing?: number | string;
  particleFontSize?: number | string;
  particleFontWeight?: number | string;
  labelFontSize?: number | string;
  labelFontWeight?: number | string;
}

export interface CreatePitchAccentOptions {
  reading: PitchReading;
  pitch: PitchPattern;
  tailPitch?: PitchValue;
  accent?: number | string | null;
  particle?: PitchReading;
  ariaLabel?: string;
  geometry?: PitchAccentGeometry;
  lineParams?: PitchAccentLineParams;
  theme?: PitchAccentThemeName | PitchAccentTheme;
  fontParams?: PitchAccentFontParams;
}

export interface AccentPitch {
  pitch: string;
  tailPitch: PitchValue;
}

export const KANSHUDO_GEOMETRY: Readonly<Required<PitchAccentGeometry>>;
export const PITCH_ACCENT_THEMES: Readonly<Record<PitchAccentThemeName, Readonly<Required<PitchAccentTheme>>>>;

export function splitMoras(reading: PitchReading): string[];
export function displayUnitsForReading(reading: PitchReading): string[];
export function expandPitchForReading(reading: PitchReading, pitch: PitchPattern): { units: string[]; pitch: string };
export function fromAccent(reading: PitchReading, accent: number | string): AccentPitch;
export function pointsForPitch(pitch: PitchPattern, tailPitch?: PitchValue, geometry?: PitchAccentGeometry): string;
export function createPitchAccent(options: CreatePitchAccentOptions): SVGSVGElement;
export function mountPitchAccents(root?: ParentNode): void;

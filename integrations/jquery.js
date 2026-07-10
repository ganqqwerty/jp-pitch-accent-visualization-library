import { createPitchAccent } from "../src/pitch-accent.js";

export function installPitchAccentPlugin($) {
  if (!$?.fn) throw new TypeError("installPitchAccentPlugin expects a jQuery-compatible object");

  $.fn.pitchAccent = function pitchAccent(options) {
    return this.each(function renderPitchAccent() {
      const config = typeof options === "function" ? options.call(this, this) : options;
      this.replaceChildren(createPitchAccent(config));
    });
  };

  return $;
}

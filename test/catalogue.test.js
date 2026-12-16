import test from "node:test";
import assert from "node:assert/strict";
import { referenceExamples } from "../examples.js";
import { expandPitchForReading, splitMoras } from "../src/pitch-accent.js";

test("decomposing the entire kana catalogue preserves pitch and visual cells", () => {
  for (const { reading, pitch } of referenceExamples) {
    if (typeof reading !== "string") continue;
    const decomposed = reading.normalize("NFD");
    assert.deepEqual(splitMoras(decomposed), splitMoras(reading), reading);
    assert.deepEqual(expandPitchForReading(decomposed, pitch), expandPitchForReading(reading, pitch), reading);
  }
});

test("verification catalogue contains valid LH examples", () => {
  assert.ok(referenceExamples.length >= 100);

  for (const example of referenceExamples) {
    const moras = splitMoras(example.reading);
    assert.equal(
      example.pitch.length,
      moras.length,
      `${example.word} should have one pitch value per mora`
    );
    assert.match(example.pitch, /^[LH]+$/, `${example.word} should use LH notation`);
    if (example.tailPitch !== undefined) {
      assert.match(example.tailPitch, /^[LH]$/, `${example.word} should use one tail pitch`);
    }
  }
});

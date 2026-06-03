import assert from "node:assert/strict";
import test from "node:test";

import { asciiTabToAlphaTex } from "../frontend/alphatex.js";

test("asciiTabToAlphaTex emits bass clef and electric bass instrument", () => {
  const tab = [
    "G|----------------|",
    "D|----------------|",
    "A|----------------|",
    "E|0---0---0---0---|"
  ].join("\n");
  const out = asciiTabToAlphaTex(tab, { tempo: 80, title: "T" });
  assert.match(out, /\\clef\(F4\)/);
  assert.match(out, /\\tuning\(G2 D2 A1 E1\)/);
  assert.match(out, /\\instrument\(33\)/);
  assert.match(out, /\\tempo 80/);
  assert.match(out, /0\.4/);
});

test("asciiTabToAlphaTex parses multi-string chords", () => {
  const tab = [
    "G|0---------------|",
    "D|0---------------|",
    "A|----------------|",
    "E|----------------|"
  ].join("\n");
  const out = asciiTabToAlphaTex(tab);
  assert.match(out, /\(0\.1 0\.2\)/);
});

test("asciiTabToAlphaTex handles two-digit frets without merging", () => {
  const tab = [
    "G|----------------|",
    "D|----------------|",
    "A|----------------|",
    "E|14--------------|"
  ].join("\n");
  const out = asciiTabToAlphaTex(tab);
  assert.match(out, /14\.4/);
  assert.doesNotMatch(out, /146/);
});

test("asciiTabToAlphaTex uses ties for irregular durations", () => {
  // 5 sixteenths note shouldn't be a perfect figure; must split with a tie continuation
  const tab = [
    "G|----------------|",
    "D|----------------|",
    "A|----------------|",
    "E|0----0----0-----|"
  ].join("\n");
  const out = asciiTabToAlphaTex(tab);
  // Tie continuation uses -.<string>
  assert.match(out, /-\.\d/);
});

test("asciiTabToAlphaTex picks up hammer-on articulation", () => {
  const tab = [
    "G|----------------|",
    "D|----------------|",
    "A|----------------|",
    "E|3h5-------------|"
  ].join("\n");
  const out = asciiTabToAlphaTex(tab);
  assert.match(out, /3\.4/);
  assert.match(out, /5\.4\{h\}/);
});

test("asciiTabToAlphaTex picks up slide articulation", () => {
  const tab = [
    "G|----------------|",
    "D|----------------|",
    "A|----------------|",
    "E|3/5-------------|"
  ].join("\n");
  const out = asciiTabToAlphaTex(tab);
  assert.match(out, /5\.4\{sl\}/);
});

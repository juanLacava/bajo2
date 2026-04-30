import { COUNT_IN_BEATS, DEFAULT_SONG_TIMING } from "./constants.js";

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function sanitizeFeedbackHtml(value) {
  return escapeHtml(value)
    .replaceAll("&lt;br&gt;", "<br>")
    .replaceAll("&lt;br/&gt;", "<br>")
    .replaceAll("&lt;br /&gt;", "<br>")
    .replaceAll("&lt;strong&gt;", "<strong>")
    .replaceAll("&lt;/strong&gt;", "</strong>");
}

export function midiToFrequency(midi) {
  return 440 * (2 ** ((midi - 69) / 12));
}

export function noteNameForMidi(midi) {
  if (!Number.isFinite(midi)) return "";
  const rounded = Math.round(midi);
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  return `${names[((rounded % 12) + 12) % 12]}${Math.floor(rounded / 12) - 1}`;
}

export function midiToSoundFontNote(midi) {
  const names = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
  return `${names[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
}

export function createSongTiming(overrides = {}) {
  return {
    beatsPerBar: DEFAULT_SONG_TIMING.beatsPerBar,
    subdivisionsPerBeat: DEFAULT_SONG_TIMING.subdivisionsPerBeat,
    countInBeats: COUNT_IN_BEATS,
    ...overrides
  };
}

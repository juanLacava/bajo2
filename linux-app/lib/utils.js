export function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function midiForNoteName(note) {
  if (!note) return null;
  const match = String(note).trim().match(/^([A-G])(#?)(-?\d+)$/);
  if (!match) return null;
  const [, base, sharp, octaveRaw] = match;
  const octave = Number(octaveRaw);
  const pitchClass = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[base];
  return (octave + 1) * 12 + pitchClass + (sharp ? 1 : 0);
}

export function noteNameForMidi(midi) {
  if (!Number.isFinite(midi)) return null;
  const rounded = Math.round(midi);
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  return `${names[((rounded % 12) + 12) % 12]}${Math.floor(rounded / 12) - 1}`;
}

export function noteToMidi(noteName) {
  if (!noteName || noteName === "X") return -1;
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const match = String(noteName).trim().match(/^([A-G]#?)(\d)$/);
  if (!match) return null;
  const index = names.indexOf(match[1]);
  const octave = parseInt(match[2], 10);
  return (octave + 1) * 12 + index;
}

export function bassWrittenNoteToSoundingMidi(noteName) {
  const midi = noteToMidi(noteName);
  return midi === -1 || midi === null ? midi : midi - 12;
}

export function frequencyToPitch(frequency) {
  const midiFloat = 69 + 12 * Math.log2(frequency / 440);
  const midi = Math.round(midiFloat);
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const name = names[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return { note: `${name}${octave}`, midi, midiFloat, centsFromNearest: (midiFloat - midi) * 100 };
}

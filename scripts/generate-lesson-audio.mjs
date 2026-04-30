import { mkdir, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

import { lessons } from "../shared/lessons.js";

const OUTPUT_DIR = resolve(process.argv[2] || "artifacts/lesson-audio-regression");
const SAMPLE_RATE = 44100;
const NOTE_PITCH_CLASS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function writeAscii(buffer, offset, text) {
  for (let index = 0; index < text.length; index += 1) {
    buffer.writeUInt8(text.charCodeAt(index), offset + index);
  }
}

function midiForNoteName(note) {
  const match = String(note || "").match(/^([A-G])(#?)(-?\d+)$/);
  if (!match) return 40;
  const [, base, sharp, octaveRaw] = match;
  return (Number(octaveRaw) + 1) * 12 + NOTE_PITCH_CLASS[base] + (sharp ? 1 : 0);
}

function noteNameForMidi(midi) {
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  return `${names[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
}

function frequencyForNoteName(note) {
  return 440 * (2 ** ((midiForNoteName(note) - 69) / 12));
}

function buildSyntheticWav(events, durationSeconds, { noise = 0, rough = false } = {}) {
  const sampleCount = Math.ceil(durationSeconds * SAMPLE_RATE);
  const dataBytes = sampleCount * 2;
  const buffer = Buffer.alloc(44 + dataBytes);
  const mix = new Float64Array(sampleCount);

  writeAscii(buffer, 0, "RIFF");
  buffer.writeUInt32LE(36 + dataBytes, 4);
  writeAscii(buffer, 8, "WAVE");
  writeAscii(buffer, 12, "fmt ");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  writeAscii(buffer, 36, "data");
  buffer.writeUInt32LE(dataBytes, 40);

  for (const event of events) {
    const start = Math.max(0, Math.round(event.start * SAMPLE_RATE));
    const length = Math.max(1, Math.round(event.duration * SAMPLE_RATE));
    const baseFrequency = frequencyForNoteName(event.note);
    for (let index = 0; index < length && start + index < sampleCount; index += 1) {
      const time = index / SAMPLE_RATE;
      const vibrato = rough ? 1 + 0.024 * Math.sin(2 * Math.PI * (5.8 + (event.seed || 0) % 4) * time) : 1;
      const phase = 2 * Math.PI * baseFrequency * vibrato * time;
      const attack = Math.min(1, time / (rough ? 0.004 : 0.018));
      const release = Math.min(1, (length - index) / Math.max(1, Math.round((rough ? 0.018 : 0.055) * SAMPLE_RATE)));
      const decay = rough ? 0.8 + 0.2 * Math.sin(2 * Math.PI * (23 + (event.seed || 0)) * time) : 0.72 + 0.28 * Math.exp(-time * 2.8);
      const sample = event.amplitude * attack * release * decay
        * (Math.sin(phase) + 0.38 * Math.sin(2 * phase) + 0.16 * Math.sin(3 * phase));
      mix[start + index] += sample;
    }
  }

  for (let index = 0; index < sampleCount; index += 1) {
    const sample = Math.max(-0.98, Math.min(0.98, mix[index] + (Math.random() * 2 - 1) * noise));
    buffer.writeInt16LE(Math.round(sample * 32767), 44 + index * 2);
  }

  return buffer;
}

function syntheticEventsForLesson(lesson, kind) {
  const beatDuration = 60 / lesson.tempo;
  const expected = lesson.expectedPattern || [];
  if (kind === "reference") {
    return expected.map((event) => ({
      note: event.note,
      start: event.startBeat * beatDuration,
      duration: event.durationBeats * beatDuration,
      amplitude: 0.28
    }));
  }

  if (kind === "intermediate") {
    const timingOffsets = [0.04, -0.055, 0.08, -0.035, 0.02, 0.11];
    const durationFactors = [0.86, 0.72, 1.08, 0.66, 0.95, 0.8];
    return expected.map((event, index) => {
      const shouldMissPitch = index % 5 === 2 || index % 7 === 4;
      const note = shouldMissPitch
        ? noteNameForMidi(midiForNoteName(event.note) + (index % 2 ? 5 : 7))
        : event.note;
      return {
        note,
        start: Math.max(0, (event.startBeat + timingOffsets[index % timingOffsets.length]) * beatDuration),
        duration: Math.max(0.08, event.durationBeats * durationFactors[index % durationFactors.length] * beatDuration),
        amplitude: 0.24,
        seed: index
      };
    });
  }

  const offsets = [0.28, -0.38, 0.62, -0.18, 0.45];
  const durationFactors = [0.22, 0.45, 0.18, 0.65, 0.3];
  const transpositions = [5, 8, 11, 13, 17, 20];
  return Array.from({ length: expected.length + 3 }, (_, index) => {
    const event = expected[index % expected.length];
    return {
      note: noteNameForMidi(midiForNoteName(event.note) + transpositions[index % transpositions.length]),
      start: Math.max(0, (event.startBeat + offsets[index % offsets.length]) * beatDuration),
      duration: Math.max(0.08, event.durationBeats * durationFactors[index % durationFactors.length] * beatDuration),
      amplitude: 0.22,
      seed: index
    };
  });
}

async function main() {
  await rm(OUTPUT_DIR, { recursive: true, force: true });
  await mkdir(OUTPUT_DIR, { recursive: true });

  const manifest = [];
  for (const [index, lesson] of lessons.entries()) {
    const lessonDir = join(OUTPUT_DIR, `lesson-${String(index + 1).padStart(2, "0")}`);
    await mkdir(lessonDir, { recursive: true });
    const durationSeconds = Math.max(...lesson.expectedPattern.map((event) => (event.startBeat + event.durationBeats) * (60 / lesson.tempo))) + 0.75;
    const files = [
      ["reference", buildSyntheticWav(syntheticEventsForLesson(lesson, "reference"), durationSeconds)],
      ["intermediate", buildSyntheticWav(syntheticEventsForLesson(lesson, "intermediate"), durationSeconds, { noise: 0.001, rough: false })],
      ["wrong", buildSyntheticWav(syntheticEventsForLesson(lesson, "wrong"), durationSeconds, { noise: 0.012, rough: true })]
    ];

    const entry = { lesson: index + 1, title: lesson.title, files: {} };
    for (const [kind, wav] of files) {
      const filePath = join(lessonDir, `${kind}.wav`);
      await writeFile(filePath, wav);
      entry.files[kind] = filePath;
    }
    manifest.push(entry);
  }

  await writeFile(join(OUTPUT_DIR, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`WAVs generados en ${OUTPUT_DIR}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

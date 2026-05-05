import { mkdtemp, rm, writeFile, mkdir } from "node:fs/promises";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.DEMO_MODE = "true";
process.env.AUDIO_PREPROCESS = "false";

const { lessons } = await import("../shared/lessons.js");
const { detectOnsets, detectPitch } = await import("../lib/audio-tools.js");
const {
  chooseSegmentation,
  segmentNotesByExpectedGrid,
  segmentNotesByOnsets
} = await import("../lib/segmentation.js");
const { compareWithBestReferenceWindow } = await import("../lib/comparison.js");
const { __testing } = await import("../server.js");

const {
  bassWrittenNoteToSoundingMidi,
  buildExpectedEvents,
  frequencyToPitch,
  noteToMidi,
  scoreAnalysis
} = __testing;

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
      mix[start + index] += event.amplitude * attack * release * decay
        * (Math.sin(phase) + 0.38 * Math.sin(2 * phase) + 0.16 * Math.sin(3 * phase));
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
      return {
        note: shouldMissPitch ? noteNameForMidi(midiForNoteName(event.note) + (index % 2 ? 5 : 7)) : event.note,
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

async function analyzeSyntheticLesson(lesson, wavPath) {
  const points = await detectPitch(wavPath);
  const onsets = await detectOnsets(wavPath);
  const onsetNotes = segmentNotesByOnsets(points, onsets, {
    frequencyToPitch,
    beatDuration: 60 / lesson.tempo
  });
  const gridNotes = segmentNotesByExpectedGrid(lesson, points, onsets, {
    buildExpectedEvents,
    frequencyToPitch
  });
  const { notes, method } = chooseSegmentation(lesson, onsetNotes, gridNotes, { buildExpectedEvents });
  const referenceEvents = buildExpectedEvents(lesson).map((event) => ({
    pitch: event.isGhost ? -1 : bassWrittenNoteToSoundingMidi(event.note),
    acceptedPitches: event.isGhost
      ? [-1]
      : [bassWrittenNoteToSoundingMidi(event.note), noteToMidi(event.note), event.midi].filter(Number.isFinite),
    noteName: event.note,
    onset: event.expectedStart * 1000,
    duration: event.expectedDuration * 1000
  }));
  const studentEvents = notes.map((note) => ({
    pitch: note.midi,
    noteName: note.note,
    onset: note.start * 1000,
    duration: note.duration * 1000,
    confidence: note.confidence,
    samples: note.samples,
    stability: note.stability
  }));
  const comparison = compareWithBestReferenceWindow(referenceEvents, studentEvents);
  const audioStats = {
    durationSeconds: Math.max(...lesson.expectedPattern.map((event) => (event.startBeat + event.durationBeats) * (60 / lesson.tempo))) + 0.75,
    tooQuiet: false,
    clipped: false
  };
  const analysis = scoreAnalysis(lesson, notes, points, onsets, audioStats, comparison);
  return {
    scores: analysis.scores,
    average: Math.round(Object.values(analysis.scores).reduce((sum, value) => sum + value, 0) / Object.values(analysis.scores).length),
    coverage: Number((comparison.metrics.coverage || 0).toFixed(3)),
    noteAccuracy: Math.round((comparison.metrics.accuracy || 0) * 100),
    extraNotes: comparison.metrics.extraNotes,
    segmentation: method,
    statuses: comparison.pairs.reduce((counts, pair) => {
      counts[pair.status] = (counts[pair.status] || 0) + 1;
      return counts;
    }, {})
  };
}

await mkdir("artifacts", { recursive: true });
const directory = await mkdtemp(join(tmpdir(), "bajo-summary-"));
const rows = [];
try {
  for (const [index, lesson] of lessons.entries()) {
    const durationSeconds = Math.max(...lesson.expectedPattern.map((event) => (event.startBeat + event.durationBeats) * (60 / lesson.tempo))) + 0.75;
    for (const kind of ["reference", "intermediate", "wrong"]) {
      const wavPath = join(directory, `lesson-${index + 1}-${kind}.wav`);
      const options = kind === "wrong"
        ? { noise: 0.012, rough: true }
        : kind === "intermediate"
          ? { noise: 0.001, rough: false }
          : {};
      await writeFile(wavPath, buildSyntheticWav(syntheticEventsForLesson(lesson, kind), durationSeconds, options));
      const result = await analyzeSyntheticLesson(lesson, wavPath);
      rows.push({
        lesson: index + 1,
        title: lesson.title,
        kind,
        ...result
      });
    }
    console.error(`lesson ${index + 1}/${lessons.length}`);
  }
} finally {
  await rm(directory, { recursive: true, force: true });
}

writeFileSync("artifacts/lessons1-22_synthetic_eval_summary.json", JSON.stringify(rows, null, 2));
console.log(JSON.stringify(rows, null, 2));

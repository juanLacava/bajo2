import assert from "node:assert/strict";
import test from "node:test";
import { chooseSegmentation } from "../lib/segmentation.js";

process.env.DEMO_MODE = "true";

const { __testing } = await import("../server.js");

const {
  buildExpectedEvents,
  bassWrittenNoteToSoundingMidi,
  compareWithBestReferenceWindow,
  compareWithReference,
  compareWithReferenceDTW,
  frequencyToPitch,
  localFeedback,
  midiForNoteName,
  noteNameForMidi,
  noteToMidi,
  parseAubioTimes,
  parseBassTabEvents,
  parsePitchOutput,
  scoreAnalysis
} = __testing;

test("parsePitchOutput keeps usable bass-range points only", () => {
  assert.deepEqual(parsePitchOutput(`
0.000 0
0.010 41.2
0.020 82.41
0.030 900
bad data
  `), [
    { time: 0.01, frequency: 41.2 },
    { time: 0.02, frequency: 82.41 }
  ]);
});

test("parseAubioTimes ignores invalid and negative timestamps", () => {
  assert.deepEqual(parseAubioTimes("0.10\n-0.2\nfoo\n0.45 extra\n"), [0.1, 0.45]);
});

test("note conversion helpers cover bass notes and octaves", () => {
  assert.equal(midiForNoteName("E2"), 40);
  assert.equal(noteToMidi("A2"), 45);
  assert.equal(bassWrittenNoteToSoundingMidi("E2"), 28);
  assert.equal(bassWrittenNoteToSoundingMidi("A2"), 33);
  assert.equal(noteNameForMidi(55), "G3");
  assert.equal(frequencyToPitch(82.4069).note, "E2");
});

test("parseBassTabEvents extracts notes and ghost notes in reading order", () => {
  const events = parseBassTabEvents(`G|--------|
D|----2---|
A|--x-----|
E|0-------|`, { tempo: 60 });

  assert.deepEqual(events.map((event) => ({
    note: event.note,
    midi: event.midi,
    isGhost: event.isGhost,
    expectedStart: event.expectedStart
  })), [
    { note: "E2", midi: 40, isGhost: false, expectedStart: 0 },
    { note: null, midi: null, isGhost: true, expectedStart: 0.5 },
    { note: "E3", midi: 52, isGhost: false, expectedStart: 1 }
  ]);
});

test("shared lesson patterns collapse simultaneous tab columns for monophonic bass analysis", async () => {
  const { lessons } = await import("../shared/lessons.js");
  const lesson3 = lessons[2];
  const starts = lesson3.expectedPattern.map((event) => event.startBeat);

  assert.equal(new Set(starts).size, starts.length);
  assert.ok(lesson3.expectedPattern.length < 28);
});

test("buildExpectedEvents prefers expectedPattern and keeps tab as fallback", () => {
  const lesson = {
    tempo: 60,
    tab: "E|0-2-|",
    expectedPattern: [{ note: "A2", startBeat: 0, durationBeats: 1 }]
  };

  const events = buildExpectedEvents(lesson, []);

  assert.equal(events.length, 1);
  assert.equal(events[0].expectedSource, "manual-pattern");
  assert.equal(events[0].note, "A2");

  const fallbackEvents = buildExpectedEvents({ tempo: 60, tab: "E|0-2-|", expectedPattern: [] }, []);
  assert.equal(fallbackEvents.length, 2);
  assert.equal(fallbackEvents[0].expectedSource, "lesson-tab-fallback");
});

test("compareWithReference marks correct notes and timing", () => {
  const lesson = {
    tempo: 60,
    tab: "",
    expectedPattern: [
      { note: "E2", startBeat: 0, durationBeats: 1 },
      { note: "A2", startBeat: 1, durationBeats: 1 }
    ],
    expectedNotes: []
  };
  const notes = [
    { note: "E2", midi: 40, midiFloat: 40, start: 0.02, end: 0.9, duration: 0.88, samples: 12, confidence: 0.95, stability: 5 },
    { note: "A2", midi: 45, midiFloat: 45, start: 1.04, end: 1.9, duration: 0.86, samples: 12, confidence: 0.95, stability: 6 }
  ];

  const comparison = compareWithReference(lesson, notes);

  assert.equal(comparison.missingNotes, 0);
  assert.equal(comparison.extraNotes, 0);
  assert.deepEqual(comparison.pairs.map((pair) => pair.status), ["correct", "correct"]);
  assert.ok(comparison.pairs.every((pair) => pair.noteCorrect));
});

test("chooseSegmentation prefers expected grid when onsets are fragmented", () => {
  const lesson = {
    tempo: 60,
    expectedPattern: Array.from({ length: 16 }, (_, index) => ({
      note: ["E2", "A2", "D3", "G3"][index % 4],
      startBeat: index,
      durationBeats: 0.8
    })),
    expectedNotes: []
  };
  const onsetNotes = Array.from({ length: 29 }, (_, index) => ({ note: "E2", start: index * 0.5 }));
  const gridNotes = Array.from({ length: 15 }, (_, index) => ({ note: "E2", start: index }));

  const result = chooseSegmentation(lesson, onsetNotes, gridNotes, { buildExpectedEvents });

  assert.equal(result.method, "expected-grid");
  assert.equal(result.notes.length, 15);
});

test("chooseSegmentation prefers complete grid over lightly over-segmented onsets", () => {
  const lesson = {
    tempo: 60,
    expectedPattern: Array.from({ length: 16 }, (_, index) => ({
      note: ["E2", "A2", "D3", "G3"][index % 4],
      startBeat: index,
      durationBeats: 0.8
    })),
    expectedNotes: []
  };
  const onsetNotes = Array.from({ length: 18 }, (_, index) => ({ note: "E2", start: index * 0.85 }));
  const gridNotes = Array.from({ length: 16 }, (_, index) => ({ note: "E2", start: index }));

  const result = chooseSegmentation(lesson, onsetNotes, gridNotes, { buildExpectedEvents });

  assert.equal(result.method, "expected-grid");
  assert.equal(result.notes.length, 16);
});

test("chooseSegmentation prefers complete grid when repeated-note onsets miss one attack", () => {
  const lesson = {
    tempo: 65,
    expectedPattern: Array.from({ length: 13 }, (_, index) => ({
      note: "E2",
      startBeat: index,
      durationBeats: 0.8
    })),
    expectedNotes: []
  };
  const onsetNotes = Array.from({ length: 12 }, (_, index) => ({ note: "E2", start: index }));
  const gridNotes = Array.from({ length: 13 }, (_, index) => ({ note: "E2", start: index }));

  const result = chooseSegmentation(lesson, onsetNotes, gridNotes, { buildExpectedEvents });

  assert.equal(result.method, "expected-grid");
  assert.equal(result.notes.length, 13);
});

test("chooseSegmentation prefers complete grid for long structured exercises", () => {
  const lesson = {
    tempo: 70,
    expectedPattern: Array.from({ length: 18 }, (_, index) => ({
      note: ["E2", "G2", "B2"][index % 3],
      startBeat: index * 0.5,
      durationBeats: 0.4
    })),
    expectedNotes: []
  };
  const onsetNotes = Array.from({ length: 18 }, (_, index) => ({ note: "E2", start: index * 0.43 }));
  const gridNotes = Array.from({ length: 18 }, (_, index) => ({ note: "E2", start: index * 0.5 }));

  const result = chooseSegmentation(lesson, onsetNotes, gridNotes, { buildExpectedEvents });

  assert.equal(result.method, "expected-grid");
});

test("segmentNotesByExpectedGrid does not let delayed onset detection shift a clean first pitch", async () => {
  const { segmentNotesByExpectedGrid } = await import("../lib/segmentation.js");
  const lesson = {
    tempo: 60,
    expectedPattern: [
      { note: "E2", startBeat: 0, durationBeats: 0.8 },
      { note: "A2", startBeat: 1, durationBeats: 0.8 }
    ],
    expectedNotes: []
  };
  const points = [
    ...Array.from({ length: 40 }, (_, index) => ({ time: 0.02 + index * 0.015, frequency: 82.4069 })),
    ...Array.from({ length: 40 }, (_, index) => ({ time: 1.02 + index * 0.015, frequency: 110 }))
  ];

  const notes = segmentNotesByExpectedGrid(lesson, points, [0.25, 1.25], { buildExpectedEvents, frequencyToPitch });

  assert.equal(notes.length, 2);
  assert.ok(Math.abs(notes[0].start) < 0.03);
  assert.ok(Math.abs(notes[1].start - 1) < 0.03);
  assert.ok(notes[0].duration > 0.55);
});

test("compareWithReferenceDTW gives half credit for right pitch class in wrong octave", () => {
  const ref = [
    { pitch: 40, noteName: "E2", onset: 0, duration: 800 },
    { pitch: 45, noteName: "A2", onset: 1000, duration: 800 }
  ];
  const student = [
    { pitch: 52, noteName: "E3", onset: 0, duration: 800 },
    { pitch: 45, noteName: "A2", onset: 1000, duration: 800 }
  ];

  const comparison = compareWithReferenceDTW(ref, student);

  assert.equal(comparison.metrics.accuracy, 0.75);
  assert.deepEqual(comparison.pairs.map((pair) => pair.status), ["octava", "correcta"]);
});

test("compareWithReferenceDTW gives partial credit for near pitch detections", () => {
  const ref = [
    { pitch: noteToMidi("E2"), noteName: "E2", onset: 0, duration: 800 },
    { pitch: noteToMidi("A2"), noteName: "A2", onset: 1000, duration: 800 }
  ];
  const student = [
    { pitch: noteToMidi("E2") + 1, noteName: "F2", onset: 0, duration: 800, confidence: 0.9, samples: 20 },
    { pitch: noteToMidi("A2"), noteName: "A2", onset: 1000, duration: 800, confidence: 0.9, samples: 20 }
  ];

  const comparison = compareWithReferenceDTW(ref, student);

  assert.equal(comparison.metrics.accuracy, 0.675);
  assert.deepEqual(comparison.pairs.map((pair) => pair.status), ["cercana", "correcta"]);
});

test("bass written open strings match their sounding octave for class 1 analysis", () => {
  const ref = [
    { pitch: bassWrittenNoteToSoundingMidi("E2"), noteName: "E2", onset: 0, duration: 900 },
    { pitch: bassWrittenNoteToSoundingMidi("A2"), noteName: "A2", onset: 1000, duration: 900 },
    { pitch: bassWrittenNoteToSoundingMidi("D3"), noteName: "D3", onset: 2000, duration: 900 },
    { pitch: bassWrittenNoteToSoundingMidi("G3"), noteName: "G3", onset: 3000, duration: 900 }
  ];
  const student = [
    { pitch: midiForNoteName("E1"), noteName: "E1", onset: 0, duration: 900 },
    { pitch: midiForNoteName("A1"), noteName: "A1", onset: 1000, duration: 900 },
    { pitch: midiForNoteName("D2"), noteName: "D2", onset: 2000, duration: 900 },
    { pitch: midiForNoteName("G2"), noteName: "G2", onset: 3000, duration: 900 }
  ];

  const comparison = compareWithReferenceDTW(ref, student);

  assert.equal(comparison.metrics.accuracy, 1);
  assert.deepEqual(comparison.pairs.map((pair) => pair.status), ["correcta", "correcta", "correcta", "correcta"]);
});

test("bass written and sounding octaves are both accepted for open string tuning", () => {
  const ref = [
    { pitch: bassWrittenNoteToSoundingMidi("E2"), acceptedPitches: [bassWrittenNoteToSoundingMidi("E2"), noteToMidi("E2")], noteName: "E2", onset: 0, duration: 900 },
    { pitch: bassWrittenNoteToSoundingMidi("A2"), acceptedPitches: [bassWrittenNoteToSoundingMidi("A2"), noteToMidi("A2")], noteName: "A2", onset: 1000, duration: 900 }
  ];
  const student = [
    { pitch: noteToMidi("E2"), noteName: "E2", onset: 0, duration: 900 },
    { pitch: noteToMidi("A2"), noteName: "A2", onset: 1000, duration: 900 }
  ];

  const comparison = compareWithReferenceDTW(ref, student);

  assert.equal(comparison.metrics.accuracy, 1);
  assert.deepEqual(comparison.pairs.map((pair) => pair.status), ["correcta", "correcta"]);
});

test("compareWithBestReferenceWindow ignores extra bars around the best pass", () => {
  const ref = [
    { pitch: bassWrittenNoteToSoundingMidi("E2"), acceptedPitches: [bassWrittenNoteToSoundingMidi("E2"), noteToMidi("E2")], noteName: "E2", onset: 0, duration: 900 },
    { pitch: bassWrittenNoteToSoundingMidi("A2"), acceptedPitches: [bassWrittenNoteToSoundingMidi("A2"), noteToMidi("A2")], noteName: "A2", onset: 1000, duration: 900 },
    { pitch: bassWrittenNoteToSoundingMidi("D3"), acceptedPitches: [bassWrittenNoteToSoundingMidi("D3"), noteToMidi("D3")], noteName: "D3", onset: 2000, duration: 900 },
    { pitch: bassWrittenNoteToSoundingMidi("G3"), acceptedPitches: [bassWrittenNoteToSoundingMidi("G3"), noteToMidi("G3")], noteName: "G3", onset: 3000, duration: 900 }
  ];
  const student = [
    { pitch: noteToMidi("C2"), noteName: "C2", onset: 0, duration: 800 },
    { pitch: noteToMidi("E2"), noteName: "E2", onset: 5000, duration: 900 },
    { pitch: noteToMidi("A2"), noteName: "A2", onset: 6000, duration: 900 },
    { pitch: noteToMidi("D3"), noteName: "D3", onset: 7000, duration: 900 },
    { pitch: noteToMidi("G3"), noteName: "G3", onset: 8000, duration: 900 },
    { pitch: noteToMidi("C2"), noteName: "C2", onset: 14000, duration: 800 }
  ];

  const comparison = compareWithBestReferenceWindow(ref, student);

  assert.equal(comparison.metrics.accuracy, 1);
  assert.equal(comparison.metrics.sourceNoteCount, 6);
  assert.equal(comparison.metrics.selectedNoteCount, 4);
});

test("compareWithReferenceDTW does not reuse short takes for missing reference notes", () => {
  const ref = Array.from({ length: 8 }, (_, index) => ({
    pitch: [40, 45, 50, 55, 55, 50, 45, 40][index],
    noteName: ["E2", "A2", "D3", "G3", "G3", "D3", "A2", "E2"][index],
    onset: index * 1000,
    duration: 850
  }));
  const student = [
    { pitch: 40, noteName: "E2", onset: 0, duration: 850, confidence: 0.95, samples: 20 },
    { pitch: 45, noteName: "A2", onset: 1000, duration: 850, confidence: 0.95, samples: 20 },
    { pitch: 50, noteName: "D3", onset: 2000, duration: 850, confidence: 0.95, samples: 20 },
    { pitch: 55, noteName: "G3", onset: 3000, duration: 850, confidence: 0.95, samples: 20 }
  ];

  const comparison = compareWithReferenceDTW(ref, student);

  assert.equal(comparison.metrics.coverage, 0.5);
  assert.equal(comparison.pairs.filter((pair) => pair.detectedNote).length, 4);
  assert.equal(comparison.pairs.filter((pair) => pair.status === "omitida").length, 4);
});

test("scoreAnalysis keeps non-pitch metrics stable when notes are wrong", () => {
  const lesson = {
    tempo: 60,
    tab: "",
    expectedPattern: [
      { note: "E2", startBeat: 0, durationBeats: 1 },
      { note: "A2", startBeat: 1, durationBeats: 1 }
    ],
    expectedNotes: []
  };
  const notes = [
    { note: "F2", midi: 41, midiFloat: 41, start: 0, end: 0.9, duration: 0.9, samples: 20, confidence: 0.95, stability: 5 },
    { note: "A#2", midi: 46, midiFloat: 46, start: 1, end: 1.9, duration: 0.9, samples: 20, confidence: 0.95, stability: 5 }
  ];

  const analysis = scoreAnalysis(lesson, notes, [], [], { durationSeconds: 2, tooQuiet: false, clipped: false });

  assert.ok(analysis.scores.Notas <= 30);
  assert.ok(analysis.scores.Tiempo >= 90);
  assert.ok(analysis.scores.Limpieza >= 90);
  assert.ok(analysis.issues.some((issue) => issue.includes("errores de notas")));
});

test("scoreAnalysis prevents accidental timing from inflating noisy partial matches", () => {
  const lesson = {
    tempo: 60,
    tab: "",
    expectedPattern: [
      { note: "E2", startBeat: 0, durationBeats: 1 },
      { note: "A2", startBeat: 1, durationBeats: 1 },
      { note: "D3", startBeat: 2, durationBeats: 1 },
      { note: "G3", startBeat: 3, durationBeats: 1 }
    ],
    expectedNotes: []
  };
  const notes = [
    { note: "E2", midi: 40, midiFloat: 40, start: 0, end: 0.9, duration: 0.9, samples: 20, confidence: 0.4, stability: 700 },
    { note: "D2", midi: 38, midiFloat: 38, start: 1, end: 1.9, duration: 0.9, samples: 20, confidence: 0.4, stability: 740 },
    { note: "D3", midi: 50, midiFloat: 50, start: 2, end: 2.9, duration: 0.9, samples: 20, confidence: 0.4, stability: 760 },
    { note: "A#2", midi: 46, midiFloat: 46, start: 3, end: 3.9, duration: 0.9, samples: 20, confidence: 0.4, stability: 720 }
  ];
  const robustComparison = {
    pairs: [
      { expectedNote: "E2", detectedNote: "E2", correct: true, onsetDiffMs: 0 },
      { expectedNote: "A2", detectedNote: "D2", correct: false, onsetDiffMs: 0 },
      { expectedNote: "D3", detectedNote: "D3", correct: true, onsetDiffMs: 0 },
      { expectedNote: "G3", detectedNote: "A#2", correct: false, onsetDiffMs: 0 }
    ],
    metrics: { accuracy: 0.5, coverage: 1, extraNotes: 0 },
    expectedEvents: [
      { onset: 0, duration: 900 },
      { onset: 1000, duration: 900 },
      { onset: 2000, duration: 900 },
      { onset: 3000, duration: 900 }
    ]
  };

  const analysis = scoreAnalysis(lesson, notes, [], [], { durationSeconds: 4, tooQuiet: false, clipped: false }, robustComparison);

  assert.ok(analysis.scores.Notas >= 45 && analysis.scores.Notas <= 60);
  assert.ok(analysis.scores.Tiempo <= 30);
  assert.ok(analysis.scores.Duracion <= 30);
  assert.ok(analysis.scores.Consistencia <= 30);
});

test("scoreAnalysis keeps timing separate from total duration", () => {
  const lesson = {
    tempo: 60,
    tab: "",
    expectedPattern: [
      { note: "E2", startBeat: 0, durationBeats: 1 },
      { note: "A2", startBeat: 1, durationBeats: 1 },
      { note: "D3", startBeat: 2, durationBeats: 1 },
      { note: "G3", startBeat: 3, durationBeats: 1 }
    ],
    expectedNotes: []
  };
  const notes = [
    { note: "E2", midi: 40, midiFloat: 40, start: 0, end: 0.2, duration: 0.2, samples: 20, confidence: 0.95, stability: 5 },
    { note: "A2", midi: 45, midiFloat: 45, start: 1, end: 1.2, duration: 0.2, samples: 20, confidence: 0.95, stability: 5 },
    { note: "D3", midi: 50, midiFloat: 50, start: 2, end: 2.2, duration: 0.2, samples: 20, confidence: 0.95, stability: 5 },
    { note: "G3", midi: 55, midiFloat: 55, start: 3, end: 3.2, duration: 0.2, samples: 20, confidence: 0.95, stability: 5 }
  ];
  const robustComparison = {
    pairs: [
      { expectedNote: "E2", detectedNote: "E2", correct: true, onsetDiffMs: 0, durationDiffMs: -800 },
      { expectedNote: "A2", detectedNote: "A2", correct: true, onsetDiffMs: 0, durationDiffMs: -800 },
      { expectedNote: "D3", detectedNote: "D3", correct: true, onsetDiffMs: 0, durationDiffMs: -800 },
      { expectedNote: "G3", detectedNote: "G3", correct: true, onsetDiffMs: 0, durationDiffMs: -800 }
    ],
    metrics: { accuracy: 1, coverage: 1, extraNotes: 0 },
    expectedEvents: [
      { onset: 0, duration: 1000 },
      { onset: 1000, duration: 1000 },
      { onset: 2000, duration: 1000 },
      { onset: 3000, duration: 1000 }
    ]
  };

  const analysis = scoreAnalysis(lesson, notes, [], [], { durationSeconds: 4, tooQuiet: false, clipped: false }, robustComparison);

  assert.ok(analysis.scores.Tiempo >= 95);
  assert.ok(analysis.scores.Duracion < 90);
});

test("scoreAnalysis does not over-penalize modest pitch instability in cleanliness", () => {
  const lesson = {
    tempo: 60,
    tab: "",
    expectedPattern: [
      { note: "E2", startBeat: 0, durationBeats: 1 },
      { note: "A2", startBeat: 1, durationBeats: 1 }
    ],
    expectedNotes: []
  };
  const notes = [
    { note: "E2", midi: 40, midiFloat: 40, start: 0, end: 0.9, duration: 0.9, samples: 20, confidence: 0.95, stability: 28 },
    { note: "A2", midi: 45, midiFloat: 45, start: 1, end: 1.9, duration: 0.9, samples: 20, confidence: 0.95, stability: 30 }
  ];
  const robustComparison = {
    pairs: [
      { expectedNote: "E2", detectedNote: "E2", correct: true, onsetDiffMs: 0, durationDiffMs: 0, centsError: 0 },
      { expectedNote: "A2", detectedNote: "A2", correct: true, onsetDiffMs: 0, durationDiffMs: 0, centsError: 0 }
    ],
    metrics: { accuracy: 1, coverage: 1, extraNotes: 0 },
    expectedEvents: [
      { onset: 0, duration: 900 },
      { onset: 1000, duration: 900 }
    ]
  };

  const analysis = scoreAnalysis(lesson, notes, [], [], { durationSeconds: 2, tooQuiet: false, clipped: false }, robustComparison);

  assert.ok(analysis.scores.Limpieza >= 90);
});

test("compareWithReferenceDTW does not count low-confidence noise as correct notes", () => {
  const ref = [
    { pitch: noteToMidi("E2"), noteName: "E2", onset: 0, duration: 900 },
    { pitch: noteToMidi("D3"), noteName: "D3", onset: 1000, duration: 900 }
  ];
  const noisyStudent = [
    { pitch: noteToMidi("E2"), noteName: "E2", onset: 0, duration: 900, confidence: 0.13, samples: 20 },
    { pitch: noteToMidi("D3"), noteName: "D3", onset: 1000, duration: 900, confidence: 0.12, samples: 20 }
  ];

  const comparison = compareWithReferenceDTW(ref, noisyStudent);

  assert.equal(comparison.metrics.accuracy, 0);
  assert.deepEqual(comparison.pairs.map((pair) => pair.status), ["dudosa", "dudosa"]);
});

test("compareWithReferenceDTW gives partial credit to medium-confidence correct notes", () => {
  const ref = [
    { pitch: noteToMidi("E2"), noteName: "E2", onset: 0, duration: 900 },
    { pitch: noteToMidi("D3"), noteName: "D3", onset: 1000, duration: 900 }
  ];
  const student = [
    { pitch: noteToMidi("E2"), noteName: "E2", onset: 0, duration: 900, confidence: 0.35, samples: 20 },
    { pitch: noteToMidi("D3"), noteName: "D3", onset: 1000, duration: 900, confidence: 0.35, samples: 20 }
  ];

  const comparison = compareWithReferenceDTW(ref, student);

  assert.equal(comparison.metrics.accuracy, 0.45);
  assert.deepEqual(comparison.pairs.map((pair) => pair.status), ["dudosa", "dudosa"]);
});

test("compareWithReferenceDTW reports duration differences for matched notes", () => {
  const ref = [
    { pitch: noteToMidi("E2"), noteName: "E2", onset: 0, duration: 900 },
    { pitch: noteToMidi("A2"), noteName: "A2", onset: 1000, duration: 700 }
  ];
  const student = [
    { pitch: noteToMidi("E2"), noteName: "E2", onset: 0, duration: 400, confidence: 0.95, samples: 20 },
    { pitch: noteToMidi("A2"), noteName: "A2", onset: 1000, duration: 1100, confidence: 0.95, samples: 20 }
  ];

  const comparison = compareWithReferenceDTW(ref, student);

  assert.equal(comparison.metrics.accuracy, 1);
  assert.deepEqual(comparison.pairs.map((pair) => pair.durationDiffMs), [-500, 400]);
});

test("localFeedback includes concrete wrong-note details", () => {
  const lesson = {
    tempo: 60,
    focus: "notas correctas",
    title: "Notas"
  };
  const analysis = {
    lessonTempo: 60,
    scores: {
      Tiempo: 55,
      Notas: 40,
      Duracion: 60,
      Limpieza: 58,
      Consistencia: 50,
      Groove: 52
    },
    metrics: {
      noteAccuracy: 40,
      meanOnsetErrorMs: 40,
      pitchInstability: 20,
      extraNotes: 0
    },
    notes: [{ note: "E2" }, { note: "G#2" }],
    robustComparison: {
      pairs: [
        { index: 0, expectedNote: "E2", detectedNote: "E2", correct: true, status: "correcta", onsetDiffMs: 0 },
        { index: 1, expectedNote: "A2", detectedNote: "G#2", correct: false, status: "incorrecta", onsetDiffMs: 10 }
      ],
      metrics: { accuracy: 0.5, coverage: 1, extraNotes: 0 }
    },
    comparison: { pairs: [], expectedEvents: [] },
    issues: ["Varios errores de notas: revisa la afinacion o la posicion en el mastil."]
  };

  const feedback = localFeedback(lesson, analysis);

  assert.match(feedback.text, /nota 2: salio G#2 y se esperaba A2/);
  assert.match(feedback.text, /Errores concretos:/);
});

test("localFeedback does not blame notes when robust comparison is fully correct", () => {
  const lesson = {
    tempo: 60,
    focus: "afinacion",
    title: "Afinacion"
  };
  const analysis = {
    lessonTempo: 60,
    scores: {
      Tiempo: 11,
      Notas: 100,
      Duracion: 98,
      Limpieza: 10,
      Consistencia: 64,
      Groove: 8
    },
    metrics: {
      noteAccuracy: 100,
      meanOnsetErrorMs: 400,
      pitchInstability: 80,
      extraNotes: 0
    },
    notes: [{ note: "E2" }],
    robustComparison: {
      pairs: [
        { index: 0, expectedNote: "E2", detectedNote: "E2", correct: true, status: "correcta", onsetDiffMs: 0 },
        { index: 1, expectedNote: "A2", detectedNote: "A1", correct: true, status: "correcta", onsetDiffMs: 790 }
      ],
      metrics: { accuracy: 1, coverage: 1, extraNotes: 0 }
    },
    comparison: { pairs: [], expectedEvents: [] },
    issues: ["El tiempo esta inestable: intenta practicar con el metronomo mas fuerte."]
  };

  const feedback = localFeedback(lesson, analysis);

  assert.match(feedback.text, /Principal punto a corregir:<\/strong> tiempo/i);
  assert.doesNotMatch(feedback.text, /Principal punto a corregir:<\/strong> notas/i);
  assert.doesNotMatch(feedback.text, /Arranca aislando E2/i);
});

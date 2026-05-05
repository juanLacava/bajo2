import { midiForNoteName, noteNameForMidi, median } from "./utils.js";

export function parseBassTabEvents(tab, lesson = {}) {
  const openStringMidi = { E: 40, A: 45, D: 50, G: 55 };
  const lines = String(tab || "")
    .split(/\r?\n/)
    .map((line) => {
      const match = line.match(/^\s*([EADG])\|(.+?)\|?\s*$/i);
      return match ? { string: match[1].toUpperCase(), body: match[2] } : null;
    })
    .filter(Boolean);
  if (!lines.length) return [];

  const events = [];
  for (const line of lines) {
    for (let column = 0; column < line.body.length; column += 1) {
      const char = line.body[column];
      if (/\d/.test(char)) {
        let rawFret = char;
        let cursor = column + 1;
        while (cursor < line.body.length && /\d/.test(line.body[cursor])) {
          rawFret += line.body[cursor];
          cursor += 1;
        }
        const fret = Number(rawFret);
        if (Number.isFinite(fret)) {
          const midi = openStringMidi[line.string] + fret;
          events.push({ column, note: noteNameForMidi(midi), midi, isGhost: false });
        }
        column = cursor - 1;
      } else if (char.toLowerCase() === "x") {
        events.push({ column, note: null, midi: null, isGhost: true });
      }
    }
  }
  if (!events.length) return [];

  const firstColumn = Math.min(...events.map((event) => event.column));
  const columnBeat = Number.isFinite(lesson.tabColumnBeat) ? lesson.tabColumnBeat : 0.25;
  const sorted = events.sort((a, b) => a.column - b.column || (a.midi ?? 999) - (b.midi ?? 999));
  const baseEvents = sorted.map((event, index) => ({
    note: event.note,
    midi: event.midi,
    index,
    isGhost: event.isGhost,
    expectedStart: Number(((event.column - firstColumn) * columnBeat).toFixed(3)),
    expectedDuration: 0
  }));

  for (let index = 0; index < baseEvents.length; index += 1) {
    const current = baseEvents[index];
    const next = baseEvents[index + 1];
    const gap = next
      ? Math.max(columnBeat, next.expectedStart - current.expectedStart)
      : Math.max(columnBeat, lesson.expectedDurationBeats || columnBeat * 3);
    current.expectedDuration = Number(Math.max(columnBeat * 0.75, gap * 0.82).toFixed(3));
  }

  const expectedCount = Number(lesson.expectedCount || 0);
  if (expectedCount > baseEvents.length && baseEvents.length > 0) {
    const patternLength = Math.max(
      ...baseEvents.map((event) => event.expectedStart + event.expectedDuration),
      columnBeat * 4
    );
    const repeats = Math.ceil(expectedCount / baseEvents.length);
    const repeated = [];
    for (let repeat = 0; repeat < repeats; repeat += 1) {
      for (const event of baseEvents) {
        if (repeated.length >= expectedCount) break;
        repeated.push({
          ...event,
          index: repeated.length,
          expectedStart: Number((event.expectedStart + repeat * patternLength).toFixed(3))
        });
      }
    }
    return repeated;
  }

  return baseEvents;
}

export function buildExpectedEvents(lesson, detectedNotes = []) {
  if (Array.isArray(lesson.expectedPattern) && lesson.expectedPattern.length) {
    return lesson.expectedPattern
      .filter((event) => event?.note && event.note !== "X")
      .map((event, index) => ({
        note: event.note === "X" ? null : (event.note || null),
        midi: event.note === "X" ? null : midiForNoteName(event.note || null),
        index,
        isGhost: event.isGhost || event.note === "X",
        expectedSource: "manual-pattern",
        expectedStart: Number(((event.startBeat || 0) * (60 / lesson.tempo)).toFixed(3)),
        expectedDuration: Number(((event.durationBeats || 0.85) * (60 / lesson.tempo)).toFixed(3))
      }));
  }
  const tabEvents = parseBassTabEvents(lesson.tab, lesson);
  if (tabEvents.length) {
    return tabEvents
      .filter((event) => !event.isGhost)
      .map((event, index) => ({
        note: event.note,
        midi: event.midi,
        index,
        isGhost: false,
        expectedSource: "lesson-tab-fallback",
        expectedStart: Number((event.expectedStart * (60 / lesson.tempo)).toFixed(3)),
        expectedDuration: Number((Math.max(0.12, event.expectedDuration) * (60 / lesson.tempo)).toFixed(3))
      }));
  }
  const stepBeats = lesson.expectedStepBeats || 1;
  const durationBeats = lesson.expectedDurationBeats || Math.max(0.2, stepBeats * 0.85);
  if (lesson.expectedNotes && lesson.expectedNotes.length) {
    const repeatedPattern = lesson.expectedNotes.length === 1;
    const count = repeatedPattern ? Math.max(lesson.expectedCount || 1, 1) : lesson.expectedNotes.length;
    return Array.from({ length: count }, (_, index) => ({
      note: repeatedPattern ? lesson.expectedNotes[0] : lesson.expectedNotes[index],
      midi: midiForNoteName(repeatedPattern ? lesson.expectedNotes[0] : lesson.expectedNotes[index]),
      index,
      expectedSource: "expected-notes",
      expectedStart: Number((index * stepBeats * (60 / lesson.tempo)).toFixed(3)),
      expectedDuration: Number((durationBeats * (60 / lesson.tempo)).toFixed(3))
    }));
  }
  return detectedNotes.map((note, index) => ({
    note: null,
    midi: null,
    index,
    expectedSource: "detected-notes",
    expectedStart: Number((index * stepBeats * (60 / lesson.tempo)).toFixed(3)),
    expectedDuration: Number((durationBeats * (60 / lesson.tempo)).toFixed(3))
  }));
}

export function timingOffsetFor(expectedEvents, notes) {
  const count = Math.min(expectedEvents.length, notes.length, 6);
  if (!count) return 0;
  const offsets = [];
  for (let index = 0; index < count; index += 1) {
    offsets.push(notes[index].start - expectedEvents[index].expectedStart);
  }
  return median(offsets);
}

export function estimateTempo(notes) {
  if (notes.length < 3) return null;
  const intervals = [];
  for (let index = 1; index < notes.length; index += 1) {
    const interval = notes[index].start - notes[index - 1].start;
    if (interval > 0.18 && interval < 2.5) intervals.push(interval);
  }
  if (!intervals.length) return null;
  return Math.round(60 / median(intervals));
}

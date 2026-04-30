function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function mode(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function stdDeviation(values) {
  if (values.length < 2) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + ((value - mean) ** 2), 0) / values.length;
  return Math.sqrt(variance);
}

function midiForNoteName(note) {
  if (!note) return null;
  const match = String(note).trim().match(/^([A-G])(#?)(-?\d+)$/);
  if (!match) return null;
  const [, base, sharp, octaveRaw] = match;
  const octave = Number(octaveRaw);
  const pitchClass = {
    C: 0,
    D: 2,
    E: 4,
    F: 5,
    G: 7,
    A: 9,
    B: 11
  }[base] + (sharp ? 1 : 0);
  return (octave + 1) * 12 + pitchClass;
}

function requireFrequencyToPitch(dependencies = {}) {
  if (typeof dependencies.frequencyToPitch !== "function") {
    throw new Error("segmentation requiere frequencyToPitch");
  }
  return dependencies.frequencyToPitch;
}

function groupNotes(points, dependencies = {}) {
  const frequencyToPitch = requireFrequencyToPitch(dependencies);
  if (!points.length) return [];
  const groups = [];
  let current = { start: points[0].time, end: points[0].time, frequencies: [points[0].frequency] };
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index];
    const previous = points[index - 1];
    const previousMidi = frequencyToPitch(previous.frequency).midi;
    const currentMidi = frequencyToPitch(point.frequency).midi;
    const gap = point.time - previous.time;
    if (Math.abs(currentMidi - previousMidi) <= 1 && gap < 0.18) {
      current.end = point.time;
      current.frequencies.push(point.frequency);
    } else {
      groups.push(current);
      current = { start: point.time, end: point.time, frequencies: [point.frequency] };
    }
  }
  groups.push(current);
  return groups
    .map((group) => buildNoteFromSegment(group.start, group.end, group.frequencies, dependencies))
    .filter((group) => group.duration > 0.05 && group.samples >= 3);
}

function buildNoteFromSegment(start, end, frequencies, dependencies = {}) {
  const frequencyToPitch = requireFrequencyToPitch(dependencies);
  const midiValues = frequencies.map((frequency) => frequencyToPitch(frequency).midiFloat);
  const medianMidi = median(midiValues);
  const medianFrequency = 440 * (2 ** ((medianMidi - 69) / 12));
  const pitchInfo = frequencyToPitch(medianFrequency);
  const noteVotes = frequencies.map((frequency) => frequencyToPitch(frequency).note);
  const mainNote = mode(noteVotes) || pitchInfo.note;
  const noteMidi = midiForNoteName(mainNote) ?? pitchInfo.midi;
  const centValues = midiValues.map((midi) => (midi - noteMidi) * 100);
  const centOffset = median(centValues);
  const stabilityCents = stdDeviation(centValues);
  const confidence = noteVotes.filter((note) => note === mainNote).length / Math.max(1, noteVotes.length);
  return {
    note: mainNote,
    midi: noteMidi,
    midiFloat: Number(medianMidi.toFixed(3)),
    cents: Number(centOffset.toFixed(1)),
    frequency: Number(medianFrequency.toFixed(2)),
    start: Number(start.toFixed(3)),
    end: Number(end.toFixed(3)),
    duration: Number(Math.max(0, end - start).toFixed(3)),
    stability: Number(stabilityCents.toFixed(1)),
    confidence: Number(confidence.toFixed(2)),
    samples: frequencies.length
  };
}

function mergeAdjacentNotes(notes) {
  if (!notes.length) return [];
  const merged = [];
  for (const note of notes) {
    const previous = merged.at(-1);
    const gap = previous ? note.start - previous.end : Infinity;
    if (previous && previous.midi === note.midi && gap >= 0 && gap < 0.075) {
      const totalSamples = previous.samples + note.samples;
      previous.end = note.end;
      previous.duration = Number(Math.max(0.05, previous.end - previous.start).toFixed(3));
      previous.frequency = Number(((previous.frequency * previous.samples + note.frequency * note.samples) / totalSamples).toFixed(2));
      previous.cents = Number(((previous.cents * previous.samples + note.cents * note.samples) / totalSamples).toFixed(1));
      previous.stability = Number(Math.max(previous.stability, note.stability).toFixed(1));
      previous.confidence = Number(((previous.confidence * previous.samples + note.confidence * note.samples) / totalSamples).toFixed(2));
      previous.samples = totalSamples;
    } else {
      merged.push({ ...note });
    }
  }
  return merged;
}

function fuseNearbyNotes(notes, beatDuration = 0.5) {
  const filtered = notes.filter((note) => note.duration >= 0.03 || note.samples >= 4);
  const merged = mergeAdjacentNotes(filtered);
  const minGapSec = Math.min(0.08, beatDuration * 0.12);
  for (let index = merged.length - 1; index > 0; index -= 1) {
    const previous = merged[index - 1];
    const current = merged[index];
    const gap = current.start - previous.end;
    const previousPitch = previous.midiFloat ?? previous.midi;
    const currentPitch = current.midiFloat ?? current.midi;
    const pitchDiff = Math.abs(previousPitch - currentPitch);
    if (gap >= 0 && gap < minGapSec && pitchDiff <= 1) {
      const totalSamples = previous.samples + current.samples;
      previous.end = Math.max(previous.end, current.end);
      previous.duration = Number(Math.max(0.05, previous.end - previous.start).toFixed(3));
      previous.midiFloat = Number(((previousPitch * previous.samples + currentPitch * current.samples) / totalSamples).toFixed(3));
      previous.frequency = Number(((previous.frequency * previous.samples + current.frequency * current.samples) / totalSamples).toFixed(2));
      previous.cents = Number(((previous.cents * previous.samples + current.cents * current.samples) / totalSamples).toFixed(1));
      previous.stability = Number(Math.max(previous.stability, current.stability).toFixed(1));
      previous.confidence = Number(((previous.confidence * previous.samples + current.confidence * current.samples) / totalSamples).toFixed(2));
      previous.samples = totalSamples;
      merged.splice(index, 1);
    }
  }
  return merged;
}

function legacyGroupNotes(points, dependencies = {}) {
  const frequencyToPitch = requireFrequencyToPitch(dependencies);
  if (!points.length) return [];
  const groups = [];
  let current = { start: points[0].time, end: points[0].time, frequencies: [points[0].frequency] };
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index];
    const previous = points[index - 1];
    const previousMidi = frequencyToPitch(previous.frequency).midi;
    const currentMidi = frequencyToPitch(point.frequency).midi;
    const gap = point.time - previous.time;
    if (Math.abs(currentMidi - previousMidi) <= 1 && gap < 0.18) {
      current.end = point.time;
      current.frequencies.push(point.frequency);
    } else {
      groups.push(current);
      current = { start: point.time, end: point.time, frequencies: [point.frequency] };
    }
  }
  groups.push(current);
  return groups
    .map((group) => {
      const frequency = median(group.frequencies);
      const { note, midi } = frequencyToPitch(frequency);
      return {
        note,
        midi,
        frequency: Number(frequency.toFixed(2)),
        start: Number(group.start.toFixed(3)),
        end: Number(group.end.toFixed(3)),
        duration: Number(Math.max(0, group.end - group.start).toFixed(3)),
        stability: Number(stdDeviation(group.frequencies).toFixed(2)),
        samples: group.frequencies.length
      };
    })
    .filter((group) => group.duration > 0.05);
}

function segmentNotesByOnsets(points, onsets, dependencies = {}) {
  if (!points.length) return [];
  const filteredOnsets = [...new Set(onsets.filter((time) => Number.isFinite(time) && time >= 0))].sort((a, b) => a - b);
  if (!filteredOnsets.length) return groupNotes(points, dependencies);

  const notes = [];
  const effectiveOnsets = filteredOnsets[0] > points[0].time + 0.08 ? [points[0].time, ...filteredOnsets] : filteredOnsets;
  for (let index = 0; index < effectiveOnsets.length; index += 1) {
    const start = effectiveOnsets[index];
    const nextStart = effectiveOnsets[index + 1] ?? (points.at(-1)?.time ?? start);
    const segment = points.filter((point) => point.time >= start - 0.015 && point.time < nextStart - 0.015);
    if (!segment.length) continue;
    const pitches = segment.map((point) => point.frequency);
    notes.push(buildNoteFromSegment(start, segment.at(-1)?.time ?? nextStart, pitches, dependencies));
  }
  const beatDuration = Number.isFinite(dependencies.beatDuration) ? dependencies.beatDuration : 0.5;
  return fuseNearbyNotes(notes.filter((note) => note.duration >= 0.08 && note.samples >= 4), beatDuration);
}

function onsetNear(onsets, time, windowSeconds) {
  return onsets.some((onset) => Math.abs(onset - time) <= windowSeconds);
}

function estimateGridOffset(expectedEvents, points, onsets, beatDuration) {
  if (!expectedEvents.length) return 0;
  const firstPitchTime = points.find((point) => Number.isFinite(point.time))?.time;
  const firstPitchOffset = Number.isFinite(firstPitchTime) ? firstPitchTime - expectedEvents[0].expectedStart : null;
  const usefulOnsets = onsets.filter((time) => Number.isFinite(time) && time >= 0);
  if (usefulOnsets.length) {
    const count = Math.min(expectedEvents.length, usefulOnsets.length, 4);
    const offsets = [];
    for (let index = 0; index < count; index += 1) {
      offsets.push(usefulOnsets[index] - expectedEvents[index].expectedStart);
    }
    const onsetOffset = median(offsets);
    if (
      Number.isFinite(firstPitchOffset)
      && Math.abs(firstPitchOffset) <= beatDuration * 0.18
      && Math.abs(onsetOffset - firstPitchOffset) > beatDuration * 0.18
    ) {
      return clamp(firstPitchOffset, -beatDuration * 0.75, Math.max(2, beatDuration * 2));
    }
    return clamp(onsetOffset, -beatDuration * 0.75, Math.max(2, beatDuration * 2));
  }
  if (!Number.isFinite(firstPitchTime)) return 0;
  return clamp(firstPitchTime - expectedEvents[0].expectedStart, -beatDuration * 0.75, Math.max(2, beatDuration * 2));
}

function segmentNotesByExpectedGrid(lesson, points, onsets, dependencies = {}) {
  const { buildExpectedEvents } = dependencies;
  if (typeof buildExpectedEvents !== "function") {
    throw new Error("segmentNotesByExpectedGrid requiere buildExpectedEvents");
  }
  const expectedEvents = buildExpectedEvents(lesson, []);
  if (!points.length || !expectedEvents.length) return [];
  const beatDuration = 60 / lesson.tempo;
  const timingOffset = estimateGridOffset(expectedEvents, points, onsets, beatDuration);
  return expectedEvents
    .map((event, index) => {
      const adjustedStart = event.expectedStart + timingOffset;
      const leadIn = Math.min(0.045, beatDuration * 0.08);
      const windowEnd = adjustedStart + Math.max(0.08, event.expectedDuration);
      const segment = points.filter((point) => point.time >= adjustedStart + leadIn && point.time <= windowEnd);
      if (segment.length < 3) return null;
      const note = buildNoteFromSegment(adjustedStart, segment.at(-1)?.time ?? windowEnd, segment.map((point) => point.frequency), dependencies);
      const attackWindow = Math.max(0.11, Math.min(0.22, beatDuration * 0.24));
      const previous = index > 0 ? expectedEvents[index - 1] : null;
      const previousExpectedMidi = previous ? midiForNoteName(previous.note) : null;
      const pitchChanged = previousExpectedMidi !== null && note.midi !== previousExpectedMidi;
      const firstSegmentPoint = segment[0]?.time ?? adjustedStart;
      const startsNearWindow = firstSegmentPoint <= adjustedStart + attackWindow;
      return {
        ...note,
        start: Number(adjustedStart.toFixed(3)),
        duration: Number(Math.max(0, (segment.at(-1)?.time ?? windowEnd) - adjustedStart).toFixed(3)),
        attackMatched: onsetNear(onsets, adjustedStart, attackWindow) || index === 0 && startsNearWindow || pitchChanged && startsNearWindow,
        requiresAttack: true,
        segmentation: "expected-grid"
      };
    })
    .filter(Boolean);
}

function chooseSegmentation(lesson, onsetNotes, gridNotes, dependencies = {}) {
  const { buildExpectedEvents } = dependencies;
  if (typeof buildExpectedEvents !== "function") {
    throw new Error("chooseSegmentation requiere buildExpectedEvents");
  }
  const expectedCount = buildExpectedEvents(lesson, []).length;
  if (!expectedCount || !gridNotes.length) {
    return { notes: onsetNotes, method: "onset" };
  }
  if (!onsetNotes.length) {
    return { notes: gridNotes, method: "expected-grid" };
  }
  const onsetCoverage = onsetNotes.length / expectedCount;
  const gridCoverage = gridNotes.length / expectedCount;
  const onsetFragmentation = onsetNotes.length / Math.max(1, gridNotes.length);
  if (gridCoverage >= 0.8 && onsetCoverage > 1.35) {
    return { notes: gridNotes, method: "expected-grid" };
  }
  if (gridCoverage >= 0.98 && onsetCoverage < 0.98) {
    return { notes: gridNotes, method: "expected-grid" };
  }
  if (gridCoverage >= 0.98 && expectedCount >= 12) {
    return { notes: gridNotes, method: "expected-grid" };
  }
  if (gridCoverage >= 0.95 && onsetCoverage > 1.05) {
    return { notes: gridNotes, method: "expected-grid" };
  }
  if (gridCoverage >= 0.9 && onsetFragmentation > 1.35) {
    return { notes: gridNotes, method: "expected-grid" };
  }
  if (gridCoverage >= 0.55 && onsetCoverage < 0.65) {
    return { notes: gridNotes, method: "expected-grid" };
  }
  if (gridCoverage - onsetCoverage >= 0.35) {
    return { notes: gridNotes, method: "expected-grid" };
  }
  return { notes: onsetNotes, method: "onset" };
}

export {
  chooseSegmentation,
  groupNotes,
  legacyGroupNotes,
  segmentNotesByExpectedGrid,
  segmentNotesByOnsets
};

import { median, average } from "./utils.js";
import { noteNameForMidi } from "./utils.js";
import { buildExpectedEvents, timingOffsetFor } from "./lesson-analysis.js";

const EXACT_PITCH_TOLERANCE = 0.95;
const NEAR_PITCH_TOLERANCE = 1.35;
const MIN_PARTIAL_CONFIDENCE = 0.25;

function acceptedReferencePitches(event) {
  if (Array.isArray(event.acceptedPitches) && event.acceptedPitches.length) {
    return event.acceptedPitches.filter(Number.isFinite);
  }
  return Number.isFinite(event.pitch) ? [event.pitch] : [];
}

export function pitchMatch(refEvent, studentPitch) {
  if (!Number.isFinite(studentPitch)) return { distance: Infinity, exact: false, pitchClass: false };
  const accepted = acceptedReferencePitches(refEvent);
  if (!accepted.length) return { distance: Infinity, exact: false, pitchClass: false };
  const distances = accepted.map((pitch) => Math.abs(pitch - studentPitch));
  const distance = Math.min(...distances);
  const pitchClass = accepted.some((pitch) => {
    const diff = Math.abs(pitch - studentPitch);
    return diff > EXACT_PITCH_TOLERANCE
      && (Math.abs(diff % 12) < EXACT_PITCH_TOLERANCE || Math.abs(12 - (diff % 12)) < EXACT_PITCH_TOLERANCE);
  });
  return { distance, exact: distance <= EXACT_PITCH_TOLERANCE, near: distance <= NEAR_PITCH_TOLERANCE, pitchClass };
}

export function isReliableStudentEvent(event) {
  if (!event) return false;
  if (Number.isFinite(event.confidence) && event.confidence < 0.45) return false;
  if (Number.isFinite(event.samples) && event.samples < 4) return false;
  return true;
}

function allowsPartialCredit(event) {
  if (!event) return false;
  if (Number.isFinite(event.samples) && event.samples < 4) return false;
  if (Number.isFinite(event.confidence) && event.confidence < MIN_PARTIAL_CONFIDENCE) return false;
  return true;
}

// ─── helpers for compareWithReference ──────────────────────────────────────

export function pitchClassDistance(a, b) {
  const raw = Math.abs((((a - b) % 12) + 12) % 12);
  return Math.min(raw, 12 - raw);
}

export function comparisonPitch(actual, expectedMidi) {
  if (!actual || expectedMidi === null || expectedMidi === undefined) {
    return {
      midiFloat: actual?.midiFloat ?? actual?.midi ?? null,
      midi: actual?.midi ?? null,
      note: actual?.note || null,
      octaveCorrected: false
    };
  }
  const actualMidiFloat = actual.midiFloat ?? actual.midi;
  if (!Number.isFinite(actualMidiFloat)) {
    return { midiFloat: actual?.midi ?? null, midi: actual?.midi ?? null, note: actual?.note || null, octaveCorrected: false };
  }
  const candidates = [-24, -12, 0, 12, 24].map((shift) => actualMidiFloat + shift);
  const best = candidates
    .map((midiFloat) => ({ midiFloat, distance: Math.abs(midiFloat - expectedMidi) }))
    .sort((a, b) => a.distance - b.distance)[0];
  const originalPitchClassDistance = pitchClassDistance(Math.round(actualMidiFloat), expectedMidi);
  const octaveCorrected = best.distance <= 0.55
    && Math.abs(best.midiFloat - actualMidiFloat) >= 11.5
    && originalPitchClassDistance <= 1;
  const midiFloat = octaveCorrected ? best.midiFloat : actualMidiFloat;
  return { midiFloat, midi: Math.round(midiFloat), note: noteNameForMidi(midiFloat), octaveCorrected };
}

export function noteReliability(note, beatDuration = 0.75) {
  const problems = [];
  const minimumUsefulDuration = Math.min(0.08, Math.max(0.045, beatDuration * 0.12));
  if (!note) problems.push("sin nota detectada");
  if (note && note.duration < minimumUsefulDuration) problems.push("duracion demasiado corta");
  if (note && note.samples < 4) problems.push("pocas muestras de pitch");
  if (note && Number.isFinite(note.confidence) && note.confidence < 0.58) problems.push("pitch poco consistente");
  if (note && Number.isFinite(note.stability) && note.stability > 80) problems.push("afinacion inestable");
  if (note?.requiresAttack && note.attackMatched === false) problems.push("sin ataque claro");
  return { reliable: problems.length === 0, problems };
}

function alignmentPitchCost(expected, actual) {
  if (!actual || expected.midi === null || expected.midi === undefined) return 0;
  const comparable = comparisonPitch(actual, expected.midi);
  if (!Number.isFinite(comparable.midiFloat)) return 4;
  const semitoneDistance = Math.abs(comparable.midiFloat - expected.midi);
  const octavePenalty = comparable.octaveCorrected ? 0.35 : 0;
  return Math.min(4, semitoneDistance) + octavePenalty;
}

function notePairStatus({ actual, expected, reliability, comparablePitch, centsError }) {
  if (!actual) return "missing";
  if (expected.isGhost) return reliability.reliable ? "ghost" : "unclear";
  if (!expected.note) return reliability.reliable ? "detected" : "unclear";
  if (!Number.isFinite(centsError)) return "wrong";
  if (Math.abs(centsError) > 50) return "wrong";
  if (comparablePitch.octaveCorrected) return "octave";
  if (!reliability.reliable) return "unclear";
  return comparablePitch.octaveCorrected ? "octave" : "correct";
}

// ─── legacy full-DTW comparison (used by scoreAnalysis legacy path) ─────────

export function compareWithReference(lesson, notes) {
  const expectedEvents = buildExpectedEvents(lesson, notes);
  const beatDuration = 60 / lesson.tempo;
  const timingOffset = timingOffsetFor(expectedEvents, notes);
  const referenceCount = expectedEvents.length;
  const actualCount = notes.length;

  if (!referenceCount) {
    return {
      expectedEvents,
      pairs: [],
      timingOffsetMs: Math.round(timingOffset * 1000),
      missingNotes: 0,
      extraNotes: actualCount,
      unmatchedActualIndexes: notes.map((_, index) => index),
      extraEvents: notes.map((note, index) => ({ index, note })),
      alignmentCost: 0,
      alignmentMethod: "reference-dtw"
    };
  }

  const missingCost = 2.8;
  const extraCost = 1.35;
  const maxWarpSeconds = Math.max(0.7, beatDuration * 1.35);
  const dp = Array.from({ length: referenceCount + 1 }, () => new Array(actualCount + 1).fill(Infinity));
  const back = Array.from({ length: referenceCount + 1 }, () => new Array(actualCount + 1).fill(null));
  dp[0][0] = 0;

  for (let refIndex = 1; refIndex <= referenceCount; refIndex += 1) {
    dp[refIndex][0] = dp[refIndex - 1][0] + missingCost;
    back[refIndex][0] = "missing";
  }
  for (let actualIndex = 1; actualIndex <= actualCount; actualIndex += 1) {
    dp[0][actualIndex] = dp[0][actualIndex - 1] + extraCost;
    back[0][actualIndex] = "extra";
  }

  function localMatchCost(refIndex, actualIndex) {
    const expected = expectedEvents[refIndex];
    const actual = notes[actualIndex];
    const adjustedStart = expected.expectedStart + timingOffset;
    const onsetDistance = Math.abs(actual.start - adjustedStart);
    const timeCost = Math.min(4.5, onsetDistance / Math.max(0.16, beatDuration * 0.55));
    const warpPenalty = onsetDistance > maxWarpSeconds ? (onsetDistance - maxWarpSeconds) / beatDuration * 3 : 0;
    const pitchCost = alignmentPitchCost(expected, actual) * 0.85;
    const indexCost = Math.abs(refIndex - actualIndex) * 0.05;
    const reliability = noteReliability(actual, beatDuration);
    const reliabilityCost = reliability.reliable ? 0 : 0.45;
    return timeCost + warpPenalty + pitchCost + indexCost + reliabilityCost;
  }

  for (let refIndex = 1; refIndex <= referenceCount; refIndex += 1) {
    for (let actualIndex = 1; actualIndex <= actualCount; actualIndex += 1) {
      const matchCost = dp[refIndex - 1][actualIndex - 1] + localMatchCost(refIndex - 1, actualIndex - 1);
      const omitCost = dp[refIndex - 1][actualIndex] + missingCost;
      const insertCost = dp[refIndex][actualIndex - 1] + extraCost;
      const bestCost = Math.min(matchCost, omitCost, insertCost);
      dp[refIndex][actualIndex] = bestCost;
      if (bestCost === matchCost) back[refIndex][actualIndex] = "match";
      else if (bestCost === omitCost) back[refIndex][actualIndex] = "missing";
      else back[refIndex][actualIndex] = "extra";
    }
  }

  const matchedActualByExpected = new Map();
  const omittedExpectedIndexes = new Set();
  const extraActualIndexes = new Set();
  let refCursor = referenceCount;
  let actualCursor = actualCount;
  while (refCursor > 0 || actualCursor > 0) {
    const operation = back[refCursor][actualCursor];
    if (operation === "match") {
      matchedActualByExpected.set(refCursor - 1, actualCursor - 1);
      refCursor -= 1;
      actualCursor -= 1;
    } else if (operation === "missing") {
      omittedExpectedIndexes.add(refCursor - 1);
      refCursor -= 1;
    } else if (operation === "extra") {
      extraActualIndexes.add(actualCursor - 1);
      actualCursor -= 1;
    } else {
      break;
    }
  }

  const matchedActualIndexes = new Set([...matchedActualByExpected.values()]);
  for (let actualIndex = 0; actualIndex < actualCount; actualIndex += 1) {
    if (!matchedActualIndexes.has(actualIndex)) extraActualIndexes.add(actualIndex);
  }

  const pairs = expectedEvents.map((expected, index) => {
    const actualIndex = matchedActualByExpected.has(index) ? matchedActualByExpected.get(index) : null;
    const actual = actualIndex !== null ? notes[actualIndex] : null;
    const adjustedStart = expected.expectedStart + timingOffset;
    const reliability = actual
      ? noteReliability(actual, beatDuration)
      : { reliable: false, problems: ["sin nota detectada"] };
    const comparable = comparisonPitch(actual, expected.midi);
    const centsError = actual && expected.midi !== null
      ? Number(((comparable.midiFloat - expected.midi) * 100).toFixed(1))
      : null;
    const onsetErrorMs = actual ? Math.round((actual.start - adjustedStart) * 1000) : null;
    const durationErrorMs = actual ? Math.round((actual.duration - expected.expectedDuration) * 1000) : null;
    const status = notePairStatus({ actual, expected, reliability, comparablePitch: comparable, centsError });
    const pitchWithinTolerance = expected.note && Number.isFinite(centsError) && Math.abs(centsError) <= 50;
    const noteCorrect = actual ? (expected.note ? pitchWithinTolerance : reliability.reliable) : false;
    return {
      index,
      actualIndex,
      expectedNote: expected.note,
      expectedIsGhost: Boolean(expected.isGhost),
      expectedSource: expected.expectedSource || "unknown",
      detectedNote: actual?.note || null,
      comparedNote: comparable.note,
      octaveCorrected: comparable.octaveCorrected,
      status,
      centsError,
      intonationCents: actual ? actual.cents ?? null : null,
      pitchStabilityCents: actual ? actual.stability ?? null : null,
      pitchConfidence: actual ? actual.confidence ?? null : null,
      reliable: reliability.reliable,
      reliabilityProblems: reliability.problems,
      onsetErrorMs,
      durationErrorMs,
      expectedStartMs: Math.round(adjustedStart * 1000),
      rawExpectedStartMs: Math.round(expected.expectedStart * 1000),
      expectedDurationMs: Math.round(expected.expectedDuration * 1000),
      noteCorrect
    };
  });

  const unmatchedActualIndexes = notes.map((_, index) => index).filter((index) => !matchedActualIndexes.has(index));
  return {
    expectedEvents,
    pairs,
    timingOffsetMs: Math.round(timingOffset * 1000),
    missingNotes: pairs.filter((pair) => !pair.detectedNote).length,
    extraNotes: unmatchedActualIndexes.length,
    unmatchedActualIndexes,
    omittedEvents: [...omittedExpectedIndexes].sort((a, b) => a - b).map((index) => expectedEvents[index]),
    extraEvents: unmatchedActualIndexes.map((index) => ({ index, note: notes[index] })),
    alignmentCost: Number((dp[referenceCount][actualCount] || 0).toFixed(3)),
    alignmentMethod: "reference-dtw"
  };
}

// ─── robust DTW + window search ─────────────────────────────────────────────

export function compareWithReferenceDTW(refEvents, stuEvents, options = {}) {
  const {
    pitchWeight = 1.0,
    timeWeight = 0.005,
    durationWeight = 0.002,
    maxWarpMs
  } = options;
  const R = refEvents.length;
  const S = stuEvents.length;
  if (R === 0 || S === 0) return { pairs: [], metrics: { accuracy: 0, coverage: 0, extraNotes: S, windowApplied: false } };
  const typicalDurationMs = median(refEvents.map((event) => event.duration).filter(Number.isFinite));
  const effectiveMaxWarpMs = Number.isFinite(maxWarpMs)
    ? maxWarpMs
    : Math.max(450, Math.min(1800, typicalDurationMs * 1.25 || 800));

  const r0 = refEvents[0].onset;
  const s0 = stuEvents[0].onset;

  const dtw = Array.from({ length: R }, () => new Array(S).fill(Infinity));

  const getDist = (i, j) => {
    const p1 = refEvents[i].pitch;
    const p2 = stuEvents[j].pitch;
    if (p1 === -1) return Math.abs((refEvents[i].onset - r0) - (stuEvents[j].onset - s0)) * timeWeight;

    const match = pitchMatch(refEvents[i], p2);
    if (!Number.isFinite(match.distance)) return 3000;
    const reliabilityPenalty = isReliableStudentEvent(stuEvents[j]) ? 0 : 2.5;
    const pDiff = match.pitchClass && !match.exact ? 0.2 : match.distance;

    const tDiff = Math.abs((refEvents[i].onset - r0) - (stuEvents[j].onset - s0));
    if (tDiff > effectiveMaxWarpMs) return 3000;
    const durationDiff = Number.isFinite(refEvents[i].duration) && Number.isFinite(stuEvents[j].duration)
      ? Math.abs(refEvents[i].duration - stuEvents[j].duration)
      : 0;
    return (pDiff * pitchWeight) + (tDiff * timeWeight) + (durationDiff * durationWeight) + reliabilityPenalty;
  };

  dtw[0][0] = getDist(0, 0);
  for (let i = 1; i < R; i += 1) dtw[i][0] = dtw[i - 1][0] + getDist(i, 0);
  for (let j = 1; j < S; j += 1) dtw[0][j] = dtw[0][j - 1] + getDist(0, j);

  for (let i = 1; i < R; i += 1) {
    for (let j = 1; j < S; j += 1) {
      const cost = getDist(i, j);
      dtw[i][j] = cost + Math.min(dtw[i - 1][j], dtw[i][j - 1], dtw[i - 1][j - 1]);
    }
  }

  const matches = new Map();
  let ri = R - 1;
  let sj = S - 1;
  while (ri > 0 || sj > 0) {
    if (!matches.has(ri)) matches.set(ri, sj);
    const choices = [];
    if (ri > 0 && sj > 0) choices.push({ p: [ri - 1, sj - 1], v: dtw[ri - 1][sj - 1] });
    if (ri > 0) choices.push({ p: [ri - 1, sj], v: dtw[ri - 1][sj] });
    if (sj > 0) choices.push({ p: [ri, sj - 1], v: dtw[ri][sj - 1] });
    choices.sort((a, b) => a.v - b.v);
    [ri, sj] = choices[0].p;
  }
  matches.set(0, 0);

  const candidateMatches = new Map();
  for (const [refIndex, studentIndex] of matches.entries()) {
    const cost = getDist(refIndex, studentIndex);
    if (!Number.isFinite(cost) || cost >= 3000) continue;
    const refEvent = refEvents[refIndex];
    const stuEvent = stuEvents[studentIndex];
    const match = pitchMatch(refEvent, stuEvent?.pitch);
    const pitchScore = refEvent.pitch === -1 || match.exact ? 0 : match.pitchClass ? 1 : 4;
    const onsetScore = Math.abs((stuEvent.onset - s0) - (refEvent.onset - r0)) / Math.max(1, effectiveMaxWarpMs);
    const score = pitchScore + onsetScore;
    const existing = candidateMatches.get(studentIndex);
    if (!existing || score < existing.score) {
      candidateMatches.set(studentIndex, { refIndex, score });
    }
  }

  const resolvedMatches = new Map();
  const assigned = new Set();
  for (const [studentIndex, candidate] of candidateMatches.entries()) {
    resolvedMatches.set(candidate.refIndex, studentIndex);
    assigned.add(studentIndex);
  }

  const pairs = [];
  let weightedScore = 0;
  for (let r = 0; r < R; r += 1) {
    const sIdx = resolvedMatches.get(r);
    const s = stuEvents[sIdx];

    let state = "incorrecta";
    let points = 0;

    if (s) {
      const match = pitchMatch(refEvents[r], s.pitch);
      const reliable = isReliableStudentEvent(s);
      const partialCredit = allowsPartialCredit(s);
      if ((refEvents[r].pitch === -1 || match.exact) && reliable) {
        state = "correcta";
        points = 1;
      } else if ((refEvents[r].pitch === -1 || match.exact) && partialCredit) {
        state = "dudosa";
        points = 0.45;
      } else if (!reliable) {
        state = "dudosa";
      } else if (match.pitchClass) {
        state = "octava";
        points = 0.5;
      } else if (match.near) {
        state = "cercana";
        points = 0.35;
      }
    } else {
      state = "omitida";
      points = stuEvents.length ? 0.12 : 0;
    }

    weightedScore += points;
    const pitch = s ? pitchMatch(refEvents[r], s.pitch) : null;
    pairs.push({
      index: r,
      expectedNote: refEvents[r].noteName,
      detectedNote: s ? s.noteName : null,
      correct: state === "correcta",
      status: state,
      reliable: s ? isReliableStudentEvent(s) : false,
      pitchDiffCents: pitch && Number.isFinite(pitch.distance) ? Math.round(pitch.distance * 100) : null,
      centsError: pitch && Number.isFinite(pitch.distance) ? Math.round(pitch.distance * 100) : null,
      onsetDiffMs: s ? Math.round((s.onset - s0) - (refEvents[r].onset - r0)) : null,
      durationDiffMs: s && Number.isFinite(s.duration) && Number.isFinite(refEvents[r].duration)
        ? Math.round(s.duration - refEvents[r].duration)
        : null
    });
  }

  return {
    pairs,
    metrics: {
      accuracy: weightedScore / R,
      coverage: resolvedMatches.size / R,
      extraNotes: Math.max(0, S - assigned.size),
      windowApplied: false
    },
    expectedEvents: refEvents
  };
}

export function compareWithBestReferenceWindow(refEvents, stuEvents, options = {}) {
  const R = refEvents.length;
  const S = stuEvents.length;
  if (R === 0 || S === 0 || S <= R) return compareWithReferenceDTW(refEvents, stuEvents, options);

  const expectedSpan = Math.max(...refEvents.map((event) => event.onset + event.duration)) - refEvents[0].onset;
  const maxWindowMs = expectedSpan + Math.max(900, (options.maxWarpMs || 800) * 1.5);
  let best = null;
  for (let start = 0; start < S; start += 1) {
    const windowStart = stuEvents[start].onset;
    const window = stuEvents.filter((event) => event.onset >= windowStart && event.onset <= windowStart + maxWindowMs);
    if (!window.length) continue;
    const comparison = compareWithReferenceDTW(refEvents, window, options);
    const meanAbsOnset = average(comparison.pairs
      .map((pair) => Math.abs(pair.onsetDiffMs))
      .filter(Number.isFinite));
    const score = comparison.metrics.accuracy * 100
      + comparison.metrics.coverage * 12
      - comparison.metrics.extraNotes * 5
      - meanAbsOnset / 250;
    if (!best || score > best.score) {
      best = {
        score,
        comparison,
        start: windowStart,
        end: window.at(-1)?.onset ?? windowStart,
        noteCount: window.length
      };
    }
  }

  if (!best) return compareWithReferenceDTW(refEvents, stuEvents, options);
  return {
    ...best.comparison,
    metrics: {
      ...best.comparison.metrics,
      sourceNoteCount: S,
      selectedNoteCount: best.noteCount,
      selectedWindowStartMs: Math.round(best.start),
      selectedWindowEndMs: Math.round(best.end),
      windowApplied: true
    }
  };
}

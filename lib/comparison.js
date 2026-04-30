function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function acceptedReferencePitches(event) {
  if (Array.isArray(event.acceptedPitches) && event.acceptedPitches.length) {
    return event.acceptedPitches.filter(Number.isFinite);
  }
  return Number.isFinite(event.pitch) ? [event.pitch] : [];
}

const EXACT_PITCH_TOLERANCE = 0.95;
const NEAR_PITCH_TOLERANCE = 1.35;
const MIN_PARTIAL_CONFIDENCE = 0.25;

function pitchMatch(refEvent, studentPitch) {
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

function isReliableStudentEvent(event) {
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

function compareWithReferenceDTW(refEvents, stuEvents, options = {}) {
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

function compareWithBestReferenceWindow(refEvents, stuEvents, options = {}) {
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

export {
  compareWithBestReferenceWindow,
  compareWithReferenceDTW,
  isReliableStudentEvent,
  pitchMatch
};

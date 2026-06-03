import { average, clamp } from "./utils.js";

function meanAbsolute(values) {
  if (!values.length) return 0;
  return average(values.map((value) => Math.abs(value)));
}

function signalSignatureValue({ audioStats = {}, notes = [], points = [], onsets = [], actualSpanSeconds = 0 }) {
  const parts = [
    Math.round((audioStats.durationSeconds || 0) * 1000),
    Math.round((audioStats.meanVolumeDb || 0) * 10),
    Math.round((audioStats.maxVolumeDb || 0) * 10),
    Math.round((audioStats.dynamicRangeDb || 0) * 10),
    Math.round(actualSpanSeconds * 1000),
    points.length,
    notes.length * 17,
    onsets.length * 31,
    Math.round(average(notes.map((note) => note.frequency || 0)) * 10),
    Math.round(average(notes.map((note) => note.stability || 0)) * 10)
  ];
  return parts.reduce((sum, value, index) => sum + (Number.isFinite(value) ? value * (index + 3) : 0), 0);
}

function scoreAnalysis(lesson, notes, points, onsets = [], audioStats = {}, robustComparison = null, dependencies = {}) {
  const { compareToLesson, estimateTempo } = dependencies;
  if (!robustComparison && typeof compareToLesson !== "function") {
    throw new Error("scoreAnalysis requiere compareToLesson cuando no hay comparacion robusta");
  }
  const tempoDetected = typeof estimateTempo === "function" ? estimateTempo(notes) : null;

  const comparison = robustComparison
    ? {
        pairs: robustComparison.pairs || [],
        expectedEvents: robustComparison.expectedEvents || [],
        extraNotes: robustComparison.metrics?.extraNotes || 0,
        missingNotes: (robustComparison.pairs || []).filter((pair) => !pair.detectedNote).length
      }
    : compareToLesson(lesson, notes);

  const validExpected = (comparison.expectedEvents || []).filter((event) => event && (Number.isFinite(event.expectedStart) || Number.isFinite(event.onset)));
  const expectedSpanSeconds = validExpected.length
    ? Math.max(...validExpected.map((event) => ((event.expectedStart ?? event.onset) + (event.expectedDuration ?? event.duration)) / 1000))
    : Math.max(1, audioStats.durationSeconds || 0);

  const actualSpanSeconds = notes.length
    ? Math.max(...notes.map((note) => note.end)) - Math.min(...notes.map((note) => note.start))
    : audioStats.durationSeconds || 0;

  const performanceDurationErrorMs = Math.round(Math.abs(actualSpanSeconds - expectedSpanSeconds) * 1000);
  const signature = signalSignatureValue({ audioStats, notes, points, onsets, actualSpanSeconds });

  const matchedPairs = (comparison.pairs || []).filter((pair) => pair && (pair.detectedNote || pair.student));
  const noteAccuracy = robustComparison
    ? (robustComparison.metrics?.accuracy || 0)
    : (matchedPairs.filter((pair) => pair.noteCorrect).length / (comparison.expectedEvents.length || 1));

  const signedOnsetErrors = (comparison.pairs || [])
    .map((pair) => (pair ? (pair.onsetDiffMs ?? pair.onsetErrorMs) : null))
    .filter((value) => Number.isFinite(value));
  const onsetErrors = signedOnsetErrors.map((v) => Math.abs(v));
  const meanOnsetErrorMs = onsetErrors.length ? average(onsetErrors) : 150;
  const meanSignedOnsetErrorMs = signedOnsetErrors.length ? average(signedOnsetErrors) : 0;
  const onsetStdDevMs = signedOnsetErrors.length
    ? Math.sqrt(average(signedOnsetErrors.map((v) => Math.pow(v - meanSignedOnsetErrorMs, 2))))
    : 0;
  const durationErrors = (comparison.pairs || [])
    .map((pair) => (pair ? Math.abs(pair.durationDiffMs ?? pair.durationErrorMs) : null))
    .filter((value) => Number.isFinite(value));
  const meanDurationErrorMs = durationErrors.length ? average(durationErrors) : 0;

  const completionRatio = robustComparison
    ? (robustComparison.metrics?.coverage || 0)
    : (matchedPairs.length / (comparison.expectedEvents.length || 1));

  const perceptualMatch = clamp(noteAccuracy, 0, 1);
  const coverageMatch = clamp(completionRatio, 0, 1);
  let scoreNotas = robustComparison
    ? Math.round(clamp(noteAccuracy, 0, 1) * 100)
    : Math.round(clamp((perceptualMatch * 0.78) + (coverageMatch * 0.22), 0, 1) * 100);
  let scoreTiempo = Math.round(clamp(100 - (meanOnsetErrorMs / 3.2), 8, 98));
  let scoreDuracion = Math.round(clamp(100 - (meanDurationErrorMs / 7.5) - (performanceDurationErrorMs / 500), 10, 98));

  const pitchInstability = average(notes.map((note) => note.stability || 0));
  const extraNotesCount = robustComparison ? (robustComparison.metrics?.extraNotes || 0) : (comparison.extraNotes || 0);
  const instabilityPenalty = Math.max(0, pitchInstability - 30) * 0.75;
  let scoreLimpieza = Math.round(clamp(96 - instabilityPenalty - (extraNotesCount * 6), 10, 96));

  let scoreConsistencia = Math.round(clamp(scoreNotas * 0.6 + scoreTiempo * 0.4 - (extraNotesCount * 2), 10, 97));
  let scoreGroove = Math.round(clamp(scoreTiempo * 0.8 + (100 - pitchInstability) * 0.2 - (extraNotesCount * 3), 8, 95));

  if (audioStats.tooQuiet) {
    scoreLimpieza = Math.min(scoreLimpieza, 40);
    scoreGroove = Math.min(scoreGroove, 50);
  }

  const missingHeavily = scoreNotas < 60 && completionRatio < 0.45;
  if (missingHeavily || extraNotesCount > 8 || pitchInstability > 300) {
    const qualityCap = scoreNotas < 20 || pitchInstability > 500 ? 30 : scoreNotas < 45 ? 55 : 65;
    scoreTiempo = Math.min(scoreTiempo, qualityCap);
    scoreLimpieza = Math.min(scoreLimpieza, qualityCap);
    scoreDuracion = Math.min(scoreDuracion, qualityCap);
    scoreConsistencia = Math.min(scoreConsistencia, qualityCap);
    scoreGroove = Math.min(scoreGroove, qualityCap);
  }

  const issues = [];
  if (!notes.length) issues.push("No se detectaron notas claras. Puede haber poco volumen, ruido o una toma demasiado corta.");
  if (completionRatio < 0.5 && scoreNotas < 45) issues.push("Toma muy incompleta: se detectaron menos de la mitad de las notas esperadas.");
  if (scoreNotas < 65) issues.push("Varios errores de notas: revisa la afinacion o la posicion en el mastil.");
  if (extraNotesCount > 2) issues.push(`Se detectaron ${extraNotesCount} ataques extra o ruidos que ensucian la toma.`);
  if (scoreTiempo < 70) issues.push("El tiempo esta inestable: intenta practicar con el metronomo mas fuerte.");
  if (audioStats.tooQuiet) issues.push("La grabacion tiene muy poco volumen; el analisis podria ser impreciso.");
  if (audioStats.clipped) issues.push("El audio esta saturado (distorsionado); aleja un poco el bajo del microfono.");

  return {
    scores: {
      Tiempo: scoreTiempo,
      Notas: scoreNotas,
      Duracion: scoreDuracion,
      Limpieza: scoreLimpieza,
      Consistencia: scoreConsistencia,
      Groove: scoreGroove
    },
    metrics: {
      noteAccuracy: Math.round(noteAccuracy * 100),
      completion: Math.round(completionRatio * 100),
      meanPitchErrorCents: Math.round(meanAbsolute((comparison.pairs || []).map((pair) => (pair ? (pair.pitchDiffCents ?? pair.centsError) : null)).filter(Number.isFinite))),
      meanOnsetErrorMs: Math.round(meanOnsetErrorMs),
      meanSignedOnsetErrorMs: Math.round(meanSignedOnsetErrorMs),
      onsetStdDevMs: Math.round(onsetStdDevMs),
      meanDurationErrorMs: Math.round(meanDurationErrorMs),
      pitchInstability: Math.round(pitchInstability),
      performanceDurationErrorMs,
      extraNotes: extraNotesCount,
      audio: audioStats,
      takeFingerprint: signature
    },
    tempoDetected,
    comparison,
    issues
  };
}

export { scoreAnalysis };

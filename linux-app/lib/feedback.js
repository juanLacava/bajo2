function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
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

function scoreAverage(scores) {
  return Math.round(
    (scores.Tiempo * 0.24)
    + (scores.Notas * 0.24)
    + (scores.Duracion * 0.16)
    + (scores.Limpieza * 0.14)
    + (scores.Consistencia * 0.12)
    + (scores.Groove * 0.1)
  );
}

function feedbackLevel(averageScore) {
  if (averageScore >= 85) return "listo para avanzar";
  if (averageScore >= 72) return "aprobable con refuerzo";
  if (averageScore >= 55) return "repetir con foco";
  return "regrabar desde mas lento";
}

function strongestScore(scores) {
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] || "tiempo";
}

function weakestScore(scores) {
  return Object.entries(scores).sort((a, b) => a[1] - b[1])[0]?.[0] || "tiempo";
}

function feedbackProblemName(scores, analysis) {
  const metrics = analysis.metrics || {};
  const robust = analysis.robustComparison || null;
  const comparison = analysis.comparison || {};
  const expectedCount = Math.max(1, metrics.expectedEventCount || robust?.pairs?.length || comparison.expectedEvents?.length || 1);
  const octaveRatio = (metrics.octaveCorrections || 0) / expectedCount;
  const robustWrongPairs = robust?.pairs?.filter((pair) => pair.expectedNote && pair.correct === false && pair.status !== "octava").length || 0;
  const missingRatio = robust
    ? (robust.pairs?.filter((pair) => !pair.detectedNote).length || 0) / expectedCount
    : (comparison.missingNotes || 0) / expectedCount;
  const extraRatio = (robust?.metrics?.extraNotes ?? comparison.extraNotes ?? 0) / expectedCount;
  const legacyWrongPairs = comparison.pairs?.filter((pair) => pair.expectedNote && pair.status === "wrong").length || 0;
  const wrongPairs = robust ? robustWrongPairs : legacyWrongPairs;
  const noteAccuracy = Number.isFinite(metrics.noteAccuracy)
    ? metrics.noteAccuracy
    : Math.round((robust?.metrics?.accuracy || 0) * 100);
  if (octaveRatio >= 0.35) return "Octava";
  if (noteAccuracy < 85 && (wrongPairs || missingRatio >= 0.25 || extraRatio >= 0.5)) return "Notas";
  const weakest = weakestScore(scores);
  return weakest === "Groove" && scores.Tiempo < 70 ? "Tiempo" : weakest;
}

function firstWrongNotePair(analysis) {
  return analysis.robustComparison?.pairs?.find((pair) => pair.expectedNote && pair.correct === false && pair.status !== "octava")
    || analysis.comparison?.pairs?.find((pair) => pair.expectedNote && !pair.noteCorrect)
    || null;
}

function summarizeWrongNotePairs(analysis, limit = 3) {
  const robustPairs = analysis.robustComparison?.pairs || [];
  const legacyPairs = analysis.comparison?.pairs || [];
  const pairs = robustPairs.length
    ? robustPairs
        .filter((pair) => pair.expectedNote && pair.correct === false)
        .map((pair) => ({
          index: pair.index,
          expected: pair.expectedNote,
          detected: pair.detectedNote,
          status: pair.status
        }))
    : legacyPairs
        .filter((pair) => pair.expectedNote && !pair.noteCorrect)
        .map((pair) => ({
          index: pair.index,
          expected: pair.expectedNote,
          detected: pair.detectedNote,
          status: pair.status
        }));
  return pairs.slice(0, limit).map((pair) => {
    const place = Number.isFinite(pair.index) ? `nota ${pair.index + 1}` : "una nota";
    if (!pair.detected) return `${place}: faltaba ${pair.expected}`;
    if (pair.status === "octava") return `${place}: ${pair.detected} fue la nota correcta en otra octava; se esperaba ${pair.expected}`;
    return `${place}: salio ${pair.detected} y se esperaba ${pair.expected}`;
  });
}

function timingDetailForFeedback(analysis) {
  const pairs = analysis.robustComparison?.pairs || analysis.comparison?.pairs || [];
  const onsetDiffs = pairs
    .map((pair) => pair.onsetDiffMs ?? pair.onsetErrorMs)
    .filter(Number.isFinite);
  if (onsetDiffs.length < 2) return "";
  const firstHalf = onsetDiffs.slice(0, Math.ceil(onsetDiffs.length / 2));
  const secondHalf = onsetDiffs.slice(Math.ceil(onsetDiffs.length / 2));
  const firstAverage = Math.round(average(firstHalf));
  const secondAverage = secondHalf.length ? Math.round(average(secondHalf)) : firstAverage;
  const globalAverage = Math.round(average(onsetDiffs));
  const direction = globalAverage > 0 ? "tarde" : "adelantadas";
  if (Math.abs(firstAverage - secondAverage) >= 80) {
    return `Las primeras entradas promediaron ${firstAverage} ms y las ultimas ${secondAverage} ms, asi que hay deriva de tempo dentro de la toma.`;
  }
  return `Las entradas estuvieron en promedio ${Math.abs(globalAverage)} ms ${direction}.`;
}

function evidenceForWeakness(weakestName, analysis) {
  const metrics = analysis.metrics || {};
  const robust = analysis.robustComparison || { pairs: [], metrics: {} };

  if (!analysis.notes?.length && !analysis.detectedNotes?.length) {
    return "La deteccion no encontro notas estables; antes de corregir musicalmente conviene mejorar la toma.";
  }

  if (weakestName === "Notas") {
    const concreteErrors = summarizeWrongNotePairs(analysis);
    if (concreteErrors.length) return `${concreteErrors.join("; ")}.`;
    const firstError = robust.pairs.find((pair) => !pair.correct);
    if (firstError) {
      if (!firstError.detectedNote) return `Falta la nota ${firstError.index + 1} (${firstError.expectedNote}) de la secuencia esperada.`;
      return `En la nota ${firstError.index + 1} se esperaba ${firstError.expectedNote} pero se detecto ${firstError.detectedNote}.`;
    }
    if (robust.metrics.extraNotes > 0) return `Hay ${robust.metrics.extraNotes} ataques extra que ensucian la ejecucion.`;
    return "Las notas principales estan correctas; el problema no es de afinacion sino de tiempo o limpieza.";
  }

  if (weakestName === "Octava") {
    const octavePair = robust.pairs.find((pair) => {
      const expectedMidi = midiForNoteName(pair.expectedNote);
      const detectedMidi = midiForNoteName(pair.detectedNote);
      return pair.detectedNote && !pair.correct && Number.isFinite(expectedMidi) && Number.isFinite(detectedMidi) && Math.abs(expectedMidi - detectedMidi) % 12 === 0;
    });
    if (octavePair) return `La nota ${octavePair.index + 1} (${octavePair.expectedNote}) se toco en una octava incorrecta.`;
  }

  if (weakestName === "Tiempo" || weakestName === "Groove" || weakestName === "Consistencia") {
    const timingDetail = timingDetailForFeedback(analysis);
    if (timingDetail) return timingDetail;
    const onset = Number.isFinite(metrics.meanOnsetErrorMs) ? metrics.meanOnsetErrorMs : null;
    const tempo = analysis.tempoDetected ? ` El tempo detectado ronda ${analysis.tempoDetected} BPM contra ${analysis.lessonTempo || "el tempo esperado"}.` : "";
    return onset !== null ? `Las entradas se corren en promedio ${onset} ms del pulso.${tempo}` : "El pulso no aparece suficientemente estable para estimar el tempo.";
  }
  if (weakestName === "Duracion") {
    return Number.isFinite(metrics.meanDurationErrorMs)
      ? `Las notas duran en promedio ${metrics.meanDurationErrorMs} ms fuera del valor esperado.`
      : "Las duraciones no quedan parejas entre ataques.";
  }
  if (weakestName === "Limpieza") {
    return Number.isFinite(metrics.pitchInstability)
      ? `La estabilidad de pitch promedio fue ${metrics.pitchInstability}; puede haber ruido, cuerda vecina o ataque poco definido.`
      : "La toma muestra ruido o ataques poco definidos entre notas.";
  }
  return analysis.issues?.[0] || "La toma necesita una repeticion mas controlada.";
}

function correctionForWeakness(weakestName, lesson, analysis) {
  const targetTempo = Math.max(40, lesson.tempo - 10);
  
  // Si la leccion tiene pasos de desarrollo, usarlos como base
  const devSteps = lesson.development?.steps || [];
  const firstStep = devSteps[0] ? ` Recorda el primer paso: "${devSteps[0]}".` : "";

  if (!analysis.notes?.length && !analysis.detectedNotes?.length) {
    return "Regraba 15 segundos cerca del microfono, una nota por vez, con el metronomo audible solo si no tapa al bajo." + firstStep;
  }
  if (weakestName === "Octava") {
    return "Revisa la posicion: toca la misma secuencia en la octava indicada por la tablatura de la clase. Aisla la primera nota esperada y comparala con el MIDI del ejercicio antes de grabar toda la frase.";
  }
  if (weakestName === "Notas") {
    const wrong = firstWrongNotePair(analysis);
    const isOctave = wrong?.status === "octava";
    const noteText = wrong?.expectedNote
      ? isOctave
        ? ` Toca ${wrong.expectedNote} y despues su octava para fijar el registro correcto antes de grabar.`
        : ` Arranca aislando ${wrong.expectedNote} antes de tocar la frase completa.`
      : "";
    return `Toca la secuencia sin metronomo una vez diciendo el nombre de cada nota, despues repetila a ${targetTempo} BPM.${noteText}`;
  }
  if (weakestName === "Tiempo" || weakestName === "Groove" || weakestName === "Consistencia") {
    return `Practica cuatro vueltas a ${targetTempo} BPM marcando el pie en negras. Si una entrada cae tarde, no pares: volve al siguiente pulso.`;
  }
  if (weakestName === "Duracion") {
    const mistake = lesson.development?.mistakes?.find(m => m.toLowerCase().includes("largo") || m.toLowerCase().includes("corto") || m.toLowerCase().includes("duracion"));
    const extraHint = mistake ? ` Ojo con este error comun: "${mistake}".` : "";
    return "Toca cada nota y apagala exactamente antes del siguiente pulso. Busca finales cortos y parejos antes de subir velocidad." + extraHint;
  }
  if (weakestName === "Limpieza") {
    return "Toca mas lento usando muting: apoya la mano derecha en la cuerda grave vecina y libera presion de la izquierda apenas termina cada nota.";
  }
  return `Repite el ejercicio a ${targetTempo} BPM y graba una toma sin detenerte.`;
}

function nextStepForFeedback(averageScore, weakestName, lesson, analysis) {
  if (!analysis.notes?.length && !analysis.detectedNotes?.length) {
    return "Regraba una toma corta y clara antes de enviarla al profesor.";
  }
  if (averageScore >= 85) {
    const criteria = lesson.development?.criteria?.[0] ? ` Cumpliste el criterio: "${lesson.development.criteria[0]}".` : "";
    return "Podes avanzar de clase; guarda una toma lenta como referencia de sonido limpio." + criteria;
  }
  if (averageScore >= 72) return `Antes de avanzar, hace una pasada extra enfocada solo en ${weakestName.toLowerCase()}.`;
  return `Repeti la entrega a ${Math.max(40, lesson.tempo - 10)} BPM y compara la tabla nota por nota.`;
}

function buildFeedbackText({ mainProblem, evidence, correction, nextStep, positive, level, trends, errorSummary = [] }) {
  const errorLine = errorSummary.length
    ? `<br><strong>Errores concretos:</strong> ${errorSummary.join("; ")}.`
    : "";
  const trendLine = trends ? `<br><strong>Tendencia:</strong> ${trends}` : "";
  return `
    <strong>Estado:</strong> ${level}.<br>
    <strong>Lo mejor:</strong> ${positive}.<br>
    <strong>Principal punto a corregir:</strong> ${mainProblem}.<br>
    <strong>Evidencia:</strong> ${evidence}${errorLine}${trendLine}<br>
    <strong>Correccion recomendada:</strong> ${correction}<br>
    <strong>Siguiente paso:</strong> ${nextStep}
  `;
}

function buildFeedbackContext(lesson, analysis, history = []) {
  const scores = analysis.scores;
  const weakestName = feedbackProblemName(scores, analysis);
  const averageScore = scoreAverage(scores);
  const level = feedbackLevel(averageScore);
  const positive = `${strongestScore(scores).toLowerCase()} fue lo mas solido de la toma`;
  const evidence = evidenceForWeakness(weakestName, analysis);
  const correction = correctionForWeakness(weakestName, lesson, analysis);
  const nextStep = nextStepForFeedback(averageScore, weakestName, lesson, analysis);
  const errorSummary = summarizeWrongNotePairs(analysis);

  // Analisis de tendencias
  let trends = "";
  if (history.length > 0) {
    const last = history[0]; // Las entregas suelen estar ordenadas por fecha desc
    const lastScore = last.scores ? scoreAverage(last.scores) : 0;
    if (averageScore > lastScore + 5) {
      trends = `¡Mejoraste! Tu puntaje subio de ${lastScore} a ${averageScore}.`;
    } else if (averageScore < lastScore - 5) {
      trends = `Esta toma fue un poco mas floja que la anterior (${lastScore}). No te apures.`;
    } else {
      trends = "Mantuviste un nivel similar a tu entrega anterior.";
    }
  }

  return {
    average: averageScore,
    level,
    mainProblem: weakestName.toLowerCase(),
    positive,
    evidence,
    correction,
    nextStep,
    errorSummary,
    trends,
    teacherEscalation: averageScore < 55 || analysis.issues?.some((issue) => issue.includes("No se detectaron notas claras"))
  };
}

function localFeedback(lesson, analysis, history = []) {
  const context = buildFeedbackContext(lesson, analysis, history);
  return {
    average: context.average,
    text: buildFeedbackText(context),
    source: "local",
    teacherEscalation: context.teacherEscalation
  };
}

export {
  buildFeedbackContext,
  buildFeedbackText,
  localFeedback
};

import {
  audioMarkers,
  audioMarkerRail,
  audioMarkerList,
  audioPlayback,
  analysisDetail,
  scoreGrid,
  feedbackBox,
  aiReadiness,
  sendTeacher,
  lessonTab
} from "../app-dom.js";
import { state, uiText } from "../app-state.js";
import { lessons } from "../lesson-data.js";
import { parseTabLayout } from "./tab-manager.js";
import { escapeHtml, sanitizeFeedbackHtml } from "../utils.js";

export function severityClassForPair(pair) {
  if (!pair) return "";
  if (pair.status === "extra") return "is-warning";
  if (pair.status === "missing" || pair.status === "wrong") return "is-critical";
  if (pair.status === "octave" || pair.status === "unclear") return "is-warning";
  if (pair.status === "correct" || pair.status === "ghost" || pair.status === "detected") return "is-good";
  if (pair.expectedNote && !pair.detectedNote) return "is-critical";
  if (pair.detectedNote && pair.reliable === false) return "is-critical";
  if (pair.expectedNote && pair.detectedNote && pair.noteCorrect === false) return "is-critical";
  const cents = Math.abs(pair.centsError ?? 0);
  const onset = Math.abs(pair.onsetErrorMs ?? 0);
  const duration = Math.abs(pair.durationErrorMs ?? 0);
  const stability = Math.abs(pair.pitchStabilityCents ?? 0);
  if (cents > 50 || onset > 130 || duration > 220 || stability > 75) return "is-critical";
  if (cents > 25 || onset > 70 || duration > 120 || stability > 45) return "is-warning";
  return "is-good";
}

export function pairStatusLabel(pair) {
  if (pair?.status === "extra") return "Extra";
  if (pair?.status === "missing") return "Omitida";
  if (pair?.status === "wrong") return "Corregir";
  if (pair?.status === "octave") return "Octava";
  if (pair?.status === "unclear") return "Dudosa";
  if (pair?.status === "ghost") return "Ghost";
  if (pair?.status === "correct" || pair?.status === "detected") return "OK";
  if (pair?.detectedNote && pair.reliable === false) return "Dudosa";
  const severity = severityClassForPair(pair);
  if (severity === "is-critical") return "Corregir";
  if (severity === "is-warning") return "Ajustar";
  return "OK";
}

export function clearAudioMarkers() {
  audioMarkers.hidden = true;
  audioMarkerRail.innerHTML = "";
  audioMarkerList.innerHTML = "";
}

export function buildMarkerEvents(analysis) {
  if (!analysis) return [];
  const robust = analysis.robustComparison;

  if (robust && robust.pairs) {
    return robust.pairs
      .filter(p => p.student)
      .map((p, idx) => ({
        index: idx,
        time: p.student.onset / 1000,
        note: p.student.noteName || "-",
        expected: p.expectedNote,
        status: p.correct ? "OK" : "Corregir",
        severity: p.correct ? "is-low" : "is-critical"
      }));
  }

  if (!analysis.notes?.length) return [];
  const pairs = analysis.comparison?.pairs || [];
  const pairByActualIndex = new Map(
    pairs
      .filter((pair) => Number.isInteger(pair.actualIndex))
      .map((pair) => [pair.actualIndex, pair])
  );
  const extraIndexes = new Set(analysis.comparison?.unmatchedActualIndexes || []);
  return analysis.notes.map((note, index) => {
    const pair = pairByActualIndex.get(index) || (extraIndexes.has(index)
      ? { status: "extra", detectedNote: note.note, expectedNote: null, reliable: true }
      : null);
    return {
      index,
      time: Number(note.start || 0),
      note: note.note || pair?.detectedNote || "-",
      expected: pair?.expectedNote || null,
      status: pairStatusLabel(pair),
      severity: severityClassForPair(pair)
    };
  });
}

export function syncActiveAudioMarker() {
  const time = audioPlayback.currentTime || 0;
  const buttons = audioMarkerList.querySelectorAll("[data-marker-index]");
  if (!buttons.length) return;
  let activeIndex = 0;
  buttons.forEach((button, index) => {
    const markerTime = Number(button.dataset.time || 0);
    if (time >= markerTime - 0.02) activeIndex = index;
  });
  buttons.forEach((button, index) => {
    button.classList.toggle("is-active", index === activeIndex);
  });
  audioMarkerRail.querySelectorAll(".audio-marker-pin").forEach((pin, index) => {
    pin.classList.toggle("is-active", index === activeIndex);
  });
}

export function renderAudioMarkers(analysis) {
  const events = buildMarkerEvents(analysis);
  if (!events.length) {
    clearAudioMarkers();
    return;
  }
  const duration = audioPlayback.duration || events.at(-1)?.time || 1;
  audioMarkers.hidden = false;
  audioMarkerRail.innerHTML = events.map((event) => `
    <button
      class="audio-marker-pin ${escapeHtml(event.severity)}"
      type="button"
      title="${escapeHtml(event.note)} · ${escapeHtml(event.status)}"
      data-marker-index="${event.index}"
      data-time="${event.time}"
      style="left:${Math.max(0, Math.min(100, (event.time / Math.max(duration, 0.1)) * 100)).toFixed(2)}%"
    ></button>
  `).join("");
  audioMarkerList.innerHTML = events.map((event) => `
    <button class="audio-marker-chip ${escapeHtml(event.severity)}" type="button" data-marker-index="${event.index}" data-time="${event.time}">
      <strong>${event.index + 1}. ${escapeHtml(event.note)}</strong>
      <span>${event.expected ? `esp. ${escapeHtml(event.expected)}` : "evento detectado"} · ${escapeHtml(event.status)}</span>
    </button>
  `).join("");
  syncActiveAudioMarker();
}

export function renderAnalysisDetail(analysis) {
  if (!analysis) {
    analysisDetail.textContent = "No hay detalle tecnico disponible para esta entrega.";
    return;
  }
  if (analysis.error === "no_signal") {
    analysisDetail.innerHTML = `
      <div class="analysis-issues">
        <strong>No se pudo analizar la toma</strong>
        <p>${escapeHtml(analysis.issues?.[0] || "No se detectaron notas claras en la grabacion.")}</p>
      </div>
    `;
    clearAudioMarkers();
    return;
  }
  const robust = analysis.robustComparison;
  const metrics = analysis.metrics || {};
  const coverageValue = Number.isFinite(metrics.coverage)
    ? metrics.coverage
    : Number.isFinite(metrics.completion)
      ? metrics.completion / 100
      : null;
  const coverageWarning = Number.isFinite(coverageValue) && coverageValue < 0.8
    ? `<div class="analysis-coverage-warning">El analisis cubrio ${Math.round(coverageValue * 100)}% del ejercicio. Para una evaluacion completa, toca el ejercicio entero sin pausas prolongadas.</div>`
    : "";
  const issues = analysis.issues?.length
    ? `<ul>${analysis.issues.slice(0, 4).map((issue) => `<li>${escapeHtml(issue)}</li>`).join("")}</ul>`
    : "<p>Sin alertas destacadas.</p>";

  const pairs = Array.isArray(robust?.pairs) ? robust.pairs : (analysis.comparison?.pairs || []);
  const extraNotes = Array.isArray(robust?.extras) ? robust.extras : (analysis.comparison?.extraEvents || []);

  const comparisons = (pairs.length || extraNotes.length)
    ? `
      <div class="analysis-table-wrap">
        <table class="analysis-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Esperada</th>
              <th>Detectada</th>
              <th>Afinacion</th>
              <th>Entrada</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            ${pairs.slice(0, 32).map((pair) => {
              const status = robust
                ? (pair.correct ? "OK" : (pair.status === "octava" || pair.status === "octave" ? "Octava" : (pair.detectedNote ? "Corregir" : "Omitida")))
                : (pairStatusLabel(pair));
              const severity = robust
                ? (pair.correct ? "low" : (pair.status === "octava" || pair.status === "octave" ? "warning" : (pair.detectedNote ? "medium" : "high")))
                : severityClassForPair(pair);
              const pitchErr = Number.isFinite(pair.centsError) ? pair.centsError : pair.pitchDiffCents;
              const onsetErr = Number.isFinite(pair.onsetErrorMs) ? pair.onsetErrorMs : pair.onsetDiffMs;

              return `
                <tr class="${escapeHtml(severity)}">
                  <td>${pair.index + 1}</td>
                  <td>${escapeHtml(pair.expectedNote || "-")}</td>
                  <td>${escapeHtml(pair.detectedNote || "-")}</td>
                  <td>${Number.isFinite(pitchErr) ? `${pitchErr > 0 ? "+" : ""}${escapeHtml(pitchErr)}` : "-"}</td>
                  <td>${Number.isFinite(onsetErr) ? `${onsetErr > 0 ? "+" : ""}${escapeHtml(onsetErr)} ms` : "-"}</td>
                  <td><span class="analysis-status ${escapeHtml(severity)}">${escapeHtml(status)}</span></td>
                </tr>
              `;
            }).join("")}
            ${extraNotes.slice(0, 10).map((extra, i) => `
              <tr class="high">
                <td>+${i + 1}</td>
                <td>-</td>
                <td>${escapeHtml(extra.noteName || extra.note || "Ruido")}</td>
                <td>-</td>
                <td>${Number.isFinite(extra.onset || extra.start) ? `${Math.round(extra.onset || extra.start * 1000)} ms` : "-"}</td>
                <td><span class="analysis-status high">Extra</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
        ${extraNotes.length > 10 ? `<p class="extra-hint">...y ${extraNotes.length - 10} ataques extra mas detectados.</p>` : ""}
      </div>
    `
    : "";

  analysisDetail.innerHTML = `
    <div class="analysis-metrics">
      <span>Tempo detectado: <strong>${escapeHtml(analysis.tempoDetected ?? "-")}</strong></span>
      <span>Afinacion media: <strong>${Number.isFinite(metrics.meanPitchErrorCents) ? `${metrics.meanPitchErrorCents} cents` : "-"}</strong></span>
      <span>Error medio de entrada: <strong>${Number.isFinite(metrics.meanOnsetErrorMs) ? `${metrics.meanOnsetErrorMs} ms` : "-"}</strong></span>
      <span>Error medio de duracion: <strong>${Number.isFinite(metrics.meanDurationErrorMs) ? `${metrics.meanDurationErrorMs} ms` : "-"}</strong></span>
      <span>Volumen medio: <strong>${Number.isFinite(metrics.audio?.meanVolumeDb) ? `${metrics.audio.meanVolumeDb} dB` : "-"}</strong></span>
      <span>Acierto de notas: <strong>${Number.isFinite(metrics.noteAccuracy) ? `${metrics.noteAccuracy}%` : "-"}</strong></span>
      <span>Completitud: <strong>${Number.isFinite(metrics.completion) ? `${metrics.completion}%` : "-"}</strong></span>
      <span>Ventana aplicada: <strong>${metrics.windowApplied ? "Si" : "No"}</strong></span>
      <span>Duracion evaluada: <strong>${Number.isFinite(metrics.evaluatedDurationSec) ? `${metrics.evaluatedDurationSec}s` : "-"}</strong></span>
      <span>Completitud confiable: <strong>${Number.isFinite(metrics.reliableCompletion) ? `${metrics.reliableCompletion}%` : "-"}</strong></span>
      <span>Notas dudosas: <strong>${Number.isFinite(metrics.unreliableNotes) ? metrics.unreliableNotes : "-"}</strong></span>
      <span>ID navegador: <strong>${escapeHtml(metrics.clientTakeId || state.audioTakeId || "-")}</strong></span>
      <span>Huella toma: <strong>${escapeHtml(metrics.takeFingerprint || "-")}</strong></span>
    </div>
    <div class="analysis-issues">
      <strong>Lectura tecnica</strong>
      ${issues}
    </div>
    ${coverageWarning}
    ${comparisons}
  `;
}

export function renderVisualTabFeedback(analysis, getActiveLessonTab) {
  if (!analysis?.robustComparison?.pairs) return;
  const lesson = lessons[state.currentLesson];
  const activeTab = getActiveLessonTab(lesson);
  const { lines, events: allEvents } = parseTabLayout(activeTab);
  const pairs = analysis.robustComparison.pairs;

  const monophonicEvents = [...allEvents.reduce((byColumn, event) => {
    const current = byColumn.get(event.column);
    if (!current || event.midi < current.midi) byColumn.set(event.column, event);
    return byColumn;
  }, new Map()).values()].sort((a, b) => a.column - b.column || a.midi - b.midi);

  const eventResults = new Map();
  monophonicEvents.forEach((event, index) => {
    const pair = pairs.find(p => p.index === index);
    if (pair) {
      let severity = "tab-note-critical";
      if (pair.correct) severity = "tab-note-good";
      else if (pair.status === "octava" || pair.status === "octave" || pair.detectedNote) severity = "tab-note-warning";
      eventResults.set(event, severity);
    }
  });

  const htmlLines = lines.map(line => {
    let html = `<span class="tab-char">${line.stringName}|</span>`;
    const lineEvents = allEvents.filter(e => e.stringName === line.stringName);

    for (let col = 0; col < line.body.length; col++) {
      const char = line.body[col];
      const event = lineEvents.find(e => e.column === col);

      if (event) {
        const severity = eventResults.get(event);
        const text = event.ghost ? "x" : String(event.fret);
        html += `<span class="tab-char ${severity || ""}">${text}</span>`;
        col += (text.length - 1);
      } else {
        const isGhost = char.toLowerCase() === "x";
        const ghostClass = isGhost ? "tab-ghost" : "";
        html += `<span class="tab-char ${ghostClass}">${escapeHtml(char)}</span>`;
      }
    }
    return html;
  });

  lessonTab.innerHTML = htmlLines.join("\n");
}

export function renderFeedback(scores, feedback, analysis, getActiveLessonTab) {
  scoreGrid.innerHTML = Object.entries(scores).map(([name, value]) => `
    <div class="score-card">
      <strong>${escapeHtml(value)}</strong>
      <span>${escapeHtml(name)}</span>
    </div>
  `).join("");
  feedbackBox.innerHTML = sanitizeFeedbackHtml(feedback.text);
  aiReadiness.textContent = feedback.teacherEscalation
    ? `Promedio ${feedback.average}/100 · revisar con profesor`
    : `Promedio ${feedback.average}/100`;
  renderAnalysisDetail(analysis);
  renderAudioMarkers(analysis);
  renderVisualTabFeedback(analysis, getActiveLessonTab);
  sendTeacher.disabled = state.activeUser?.role !== "student" || analysis?.error === "no_signal";
}

export function resetFeedbackPanel() {
  aiReadiness.textContent = uiText("noSubmission");
  scoreGrid.innerHTML = "";
  feedbackBox.textContent = uiText("feedbackEmpty");
  analysisDetail.textContent = uiText("analysisEmpty");
  clearAudioMarkers();
  sendTeacher.disabled = true;
}

import { state } from "./app-state.js";
import { lessons } from "./lesson-data.js";
import { playMetronomeTick } from "./app-midi.js";
import {
  micMeterFill,
  micMeterLabel,
  recordToggle,
  recordingState,
  feedbackBox
} from "./app-dom.js";

export function stopMicMeter() {
  if (state.micMeterFrame) cancelAnimationFrame(state.micMeterFrame);
  state.micMeterFrame = null;
  if (state.micSource) { try { state.micSource.disconnect(); } catch {} }
  state.micSource = null;
  state.micAnalyser = null;
  if (state.micAudioContext && state.micAudioContext.state !== "closed") {
    state.micAudioContext.close().catch(() => {});
  }
  state.micAudioContext = null;
  state.micPeakLevel = 0;
}

export function resetMicMeter(label = "Nivel microfono: sin señal") {
  if (micMeterFill) micMeterFill.style.width = "0%";
  if (micMeterLabel) micMeterLabel.textContent = label;
}

export function startMicMeter(stream) {
  stopMicMeter();
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    micMeterLabel.textContent = "Nivel microfono: medidor no soportado";
    return;
  }
  state.micAudioContext = new AudioContextClass();
  state.micAnalyser = state.micAudioContext.createAnalyser();
  state.micAnalyser.fftSize = 1024;
  state.micSource = state.micAudioContext.createMediaStreamSource(stream);
  state.micSource.connect(state.micAnalyser);
  const samples = new Uint8Array(state.micAnalyser.fftSize);
  const tick = () => {
    state.micAnalyser.getByteTimeDomainData(samples);
    let sum = 0;
    for (const sample of samples) {
      const centered = (sample - 128) / 128;
      sum += centered * centered;
    }
    const rms = Math.sqrt(sum / samples.length);
    const level = Math.min(100, Math.round(rms * 280));
    state.micPeakLevel = Math.max(state.micPeakLevel, level);
    micMeterFill.style.width = `${level}%`;
    micMeterLabel.textContent = level < 5
      ? `Nivel microfono: muy bajo · pico ${state.micPeakLevel}%`
      : `Nivel microfono: ${level}% · pico ${state.micPeakLevel}%`;
    state.micMeterFrame = requestAnimationFrame(tick);
  };
  tick();
}

export async function playCountIn(tempo, onComplete) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) { onComplete(); return; }
  const ctx = new AudioContextClass();
  const beatSeconds = 60 / tempo;
  const startTime = ctx.currentTime + 0.1;
  for (let i = 0; i < 4; i++) {
    playMetronomeTick(ctx, startTime + i * beatSeconds, i === 0);
    setTimeout(() => { recordingState.textContent = `Contando: ${i + 1}...`; },
      (startTime + i * beatSeconds - ctx.currentTime) * 1000);
  }
  setTimeout(() => { ctx.close(); onComplete(); },
    (startTime + 4 * beatSeconds - ctx.currentTime) * 1000);
}

// onBlobReady(blob, label) — callback inyectado desde app.js para evitar dependencia circular
export async function startRecording(onBlobReady) {
  if (!window.isSecureContext && location.hostname !== "127.0.0.1" && location.hostname !== "localhost") {
    throw new Error("El navegador solo permite grabar microfono en localhost o HTTPS.");
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Este navegador no soporta grabacion desde microfono.");
  }
  const lesson = lessons[state.currentLesson];
  const tempo = lesson.tempo || 80;
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  startMicMeter(stream);
  state.chunks = [];
  if (!window.MediaRecorder) {
    stopMicMeter();
    stream.getTracks().forEach((track) => track.stop());
    throw new Error("Este navegador no soporta MediaRecorder.");
  }
  const preferredTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
  const mimeType = preferredTypes.find((type) => MediaRecorder.isTypeSupported?.(type));
  state.mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
  state.mediaRecorder.ondataavailable = (event) => state.chunks.push(event.data);
  state.mediaRecorder.onstop = () => {
    const peak = state.micPeakLevel;
    stopMicMeter();
    stream.getTracks().forEach((track) => track.stop());
    const blobType = state.mediaRecorder?.mimeType || "audio/webm";
    const blob = new Blob(state.chunks, { type: blobType });
    if (!blob.size) {
      recordingState.textContent = "Grabacion vacia";
      feedbackBox.textContent = "No se capturo audio. Revisa el microfono o subi un archivo.";
      resetMicMeter("Nivel microfono: grabacion vacia");
      return;
    }
    micMeterFill.style.width = `${Math.min(100, peak)}%`;
    micMeterLabel.textContent = peak < 5
      ? `Nivel microfono: pico ${peak}% · señal muy baja`
      : `Nivel microfono: pico ${peak}%`;
    onBlobReady(blob, "Grabacion lista");
  };
  recordToggle.disabled = true;
  await playCountIn(tempo, () => {
    recordToggle.disabled = false;
    state.mediaRecorder.start();
    recordToggle.textContent = "Detener";
    recordToggle.classList.add("active");
    recordingState.textContent = "Grabando";
  });
}

export function stopRecording() {
  if (!state.mediaRecorder || state.mediaRecorder.state !== "recording") return;
  state.mediaRecorder.stop();
  recordToggle.textContent = "Grabar";
  recordToggle.classList.remove("active");
}

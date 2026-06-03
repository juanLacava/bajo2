import { tunerPanel, tunerStringBig, tunerStatus, tunerNeedle, tunerToggle } from "../app-dom.js";

export const TUNER_STRINGS = [
  { name: "E", midi: 28, frequency: 41.20 },
  { name: "A", midi: 33, frequency: 55.00 },
  { name: "D", midi: 38, frequency: 73.42 },
  { name: "G", midi: 43, frequency: 98.00 }
];

export function autocorrelatePitch(samples, sampleRate) {
  const size = samples.length;
  let rms = 0;
  for (let i = 0; i < size; i += 1) rms += samples[i] * samples[i];
  rms = Math.sqrt(rms / size);
  if (rms < 0.003) return -1;
  const tauMin = Math.max(2, Math.floor(sampleRate / 350));
  const tauMax = Math.min(size >> 1, Math.floor(sampleRate / 30));
  const diff = new Float32Array(tauMax + 1);
  for (let tau = 1; tau <= tauMax; tau += 1) {
    let sum = 0;
    const limit = size - tau;
    for (let i = 0; i < limit; i += 1) {
      const d = samples[i] - samples[i + tau];
      sum += d * d;
    }
    diff[tau] = sum;
  }
  const cmnd = new Float32Array(tauMax + 1);
  cmnd[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= tauMax; tau += 1) {
    running += diff[tau];
    cmnd[tau] = running > 0 ? diff[tau] * tau / running : 1;
  }
  const threshold = 0.15;
  let chosen = -1;
  for (let tau = tauMin; tau < tauMax; tau += 1) {
    if (cmnd[tau] < threshold) {
      let probe = tau;
      while (probe + 1 < tauMax && cmnd[probe + 1] < cmnd[probe]) probe += 1;
      chosen = probe;
      break;
    }
  }
  if (chosen === -1) {
    let bestVal = Infinity;
    for (let tau = tauMin; tau < tauMax; tau += 1) {
      if (cmnd[tau] < bestVal) { bestVal = cmnd[tau]; chosen = tau; }
    }
    if (chosen === -1 || bestVal > 0.5) return -1;
  }
  let refined = chosen;
  if (chosen > tauMin && chosen < tauMax) {
    const s0 = cmnd[chosen - 1];
    const s1 = cmnd[chosen];
    const s2 = cmnd[chosen + 1];
    const denom = 2 * (s0 - 2 * s1 + s2);
    if (denom !== 0) {
      const shift = (s0 - s2) / denom;
      if (Number.isFinite(shift) && Math.abs(shift) < 1) refined = chosen + shift;
    }
  }
  return sampleRate / refined;
}

export function pickClosestTunerString(frequency) {
  let bestString = TUNER_STRINGS[0];
  let bestDist = Infinity;
  for (const candidate of TUNER_STRINGS) {
    const cents = Math.abs(1200 * Math.log2(frequency / candidate.frequency));
    if (cents < bestDist) {
      bestDist = cents;
      bestString = candidate;
    }
  }
  return { string: bestString, cents: 1200 * Math.log2(frequency / bestString.frequency) };
}

export function renderTunerReading(reading, language) {
  if (!tunerPanel) return;
  tunerPanel.classList.remove("is-ok", "is-low", "is-high", "is-far", "is-far-low", "is-far-high");
  if (!reading) {
    if (tunerStringBig) tunerStringBig.textContent = "—";
    if (tunerStatus) tunerStatus.textContent = language === "en" ? "Play a string" : "Toca una cuerda";
    if (tunerNeedle) tunerNeedle.setAttribute("transform", "rotate(0)");
    return;
  }
  if (tunerStringBig) tunerStringBig.textContent = reading.string.name;
  const cents = Math.round(reading.cents);
  const absCents = Math.abs(cents);
  if (tunerStatus) {
    if (absCents <= 5) tunerStatus.textContent = language === "en" ? "In tune" : "Afinado";
    else tunerStatus.textContent = `${cents > 0 ? "+" : ""}${cents}¢`;
  }
  if (tunerNeedle) {
    const clamped = Math.max(-50, Math.min(50, reading.cents));
    tunerNeedle.setAttribute("transform", `rotate(${clamped * 1.6})`);
  }
  if (absCents <= 5) tunerPanel.classList.add("is-ok");
  else if (absCents <= 25) tunerPanel.classList.add(cents < 0 ? "is-low" : "is-high");
  else tunerPanel.classList.add(cents < 0 ? "is-far-low" : "is-far-high");
}

export async function startTuner(state, getLanguage) {
  if (state.tuner) return;
  const language = getLanguage();
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass || !navigator.mediaDevices?.getUserMedia) {
    if (tunerStatus) tunerStatus.textContent = language === "en" ? "Tuner not supported" : "Afinador no soportado";
    if (tunerPanel) tunerPanel.hidden = false;
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (error) {
    if (tunerStatus) tunerStatus.textContent = language === "en" ? "Microphone blocked" : "Microfono bloqueado";
    if (tunerPanel) tunerPanel.hidden = false;
    return;
  }
  const audioContext = new AudioContextClass();
  if (audioContext.state === "suspended") {
    try { await audioContext.resume(); } catch {}
  }
  const source = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 4096;
  source.connect(analyser);
  const buffer = new Float32Array(analyser.fftSize);
  let rafId = null;
  let lastDisplayedAt = 0;
  let lastDetectionAt = 0;
  const tick = () => {
    analyser.getFloatTimeDomainData(buffer);
    const frequency = autocorrelatePitch(buffer, audioContext.sampleRate);
    const now = performance.now();
    if (frequency > 0) {
      lastDetectionAt = now;
      if (now - lastDisplayedAt > 70) {
        renderTunerReading(pickClosestTunerString(frequency), getLanguage());
        lastDisplayedAt = now;
      }
    } else if (now - lastDetectionAt > 800 && now - lastDisplayedAt > 200) {
      renderTunerReading(null, getLanguage());
      lastDisplayedAt = now;
    }
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
  state.tuner = { stream, audioContext, source, analyser, rafId };
  if (tunerPanel) tunerPanel.hidden = false;
  if (tunerToggle) tunerToggle.textContent = language === "en" ? "Stop tuner" : "Detener afinador";
  renderTunerReading(null, language);
}

export function stopTuner(state, getLanguage) {
  const t = state.tuner;
  if (!t) {
    if (tunerPanel) tunerPanel.hidden = true;
    return;
  }
  if (t.rafId) cancelAnimationFrame(t.rafId);
  try { t.source.disconnect(); } catch {}
  try { t.stream.getTracks().forEach((track) => track.stop()); } catch {}
  if (t.audioContext.state !== "closed") t.audioContext.close().catch(() => {});
  state.tuner = null;
  if (tunerPanel) tunerPanel.hidden = true;
  if (tunerToggle) {
    const language = getLanguage();
    tunerToggle.textContent = language === "en" ? "Tune bass" : "Afinar bajo";
  }
}

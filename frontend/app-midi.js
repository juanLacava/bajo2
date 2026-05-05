import { midiToFrequency, midiToSoundFontNote } from "./utils.js";
import { state, uiText } from "./app-state.js";
import { lessons } from "./lesson-data.js";
import {
  authMessage,
  playBassMidiButton,
  playSongMidiButton,
  metronomeButton,
  practiceTempoInput
} from "./app-dom.js";

const SOUNDFONT_BASE_URL = "https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/";
const SOUNDFONT_INSTRUMENTS = { bass: "electric_bass_finger", chord: "acoustic_grand_piano" };
const stringMidi = { E: 40, A: 45, D: 50, G: 55 };

export function getPracticeTempo() {
  const lessonTempo = lessons[state.currentLesson]?.tempo || 80;
  const tempo = Number(state.practiceTempo || lessonTempo);
  return Math.max(35, Math.min(220, Number.isFinite(tempo) ? Math.round(tempo) : lessonTempo));
}

export function loadSoundFontScript(instrument) {
  if (state.soundFontScripts.has(instrument)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    window.MIDI ||= {};
    window.MIDI.Soundfont ||= {};
    const script = document.createElement("script");
    script.src = `${SOUNDFONT_BASE_URL}${instrument}-mp3.js`;
    script.async = true;
    script.onload = () => {
      state.soundFontScripts.add(instrument);
      resolve();
    };
    script.onerror = () => reject(new Error(`No se pudo cargar SoundFont: ${instrument}`));
    document.head.appendChild(script);
  });
}

export async function loadSoundFontBuffer(audioContext, instrument, midi) {
  const noteName = midiToSoundFontNote(midi);
  const key = `${instrument}:${noteName}`;
  if (state.soundFontBuffers.has(key)) return state.soundFontBuffers.get(key);
  await loadSoundFontScript(instrument);
  const source = window.MIDI?.Soundfont?.[instrument]?.[noteName];
  if (!source) throw new Error(`SoundFont sin nota ${noteName} en ${instrument}`);
  if (audioContext.state === "closed") throw new Error("Reproduccion cancelada");
  const arrayBuffer = source.startsWith("data:")
    ? dataUriToArrayBuffer(source)
    : await fetch(source).then((response) => response.arrayBuffer());
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  state.soundFontBuffers.set(key, audioBuffer);
  return audioBuffer;
}

function dataUriToArrayBuffer(source) {
  const base64 = source.split(",")[1] || "";
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes.buffer;
}

export async function prepareSoundFonts(audioContext, events, mode) {
  const bassNotes = [...new Set(events.filter((event) => !event.click && !event.drum && !event.chord).map((event) => event.midi))];
  const chordNotes = mode === "full"
    ? [...new Set(events.filter((event) => event.chord).map((event) => event.midi))]
    : [];
  const results = await Promise.allSettled([
    ...bassNotes.map((midi) => loadSoundFontBuffer(audioContext, SOUNDFONT_INSTRUMENTS.bass, midi)),
    ...chordNotes.map((midi) => loadSoundFontBuffer(audioContext, SOUNDFONT_INSTRUMENTS.chord, midi))
  ]);
  const loaded = results.filter((result) => result.status === "fulfilled").length;
  state.soundFontAvailable = loaded > 0;
  if (!loaded) {
    const error = results.find((result) => result.status === "rejected")?.reason;
    authMessage.textContent = `${error?.message || "No se pudieron cargar samples reales"}. Uso sonido local como fallback.`;
  } else {
    authMessage.textContent = `Samples reales cargados: ${loaded}.`;
  }
  return loaded;
}

export function hasSoundFontSample(instrument, midi) {
  return state.soundFontBuffers.has(`${instrument}:${midiToSoundFontNote(midi)}`);
}

function writeAscii(bytes, text) {
  for (let index = 0; index < text.length; index += 1) bytes.push(text.charCodeAt(index));
}

function writeUint16(bytes, value) {
  bytes.push((value >> 8) & 0xff, value & 0xff);
}

function writeUint32(bytes, value) {
  bytes.push((value >> 24) & 0xff, (value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff);
}

function writeVariableLength(bytes, value) {
  let buffer = value & 0x7f;
  while ((value >>= 7)) {
    buffer <<= 8;
    buffer |= ((value & 0x7f) | 0x80);
  }
  while (true) {
    bytes.push(buffer & 0xff);
    if (buffer & 0x80) buffer >>= 8;
    else break;
  }
}

export function slugifyFileName(value) {
  return String(value || "cancion")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "cancion";
}

export function getPodcastAudioFileName(lessonIndex) {
  return `${String(lessonIndex + 1).padStart(2, "0")}-podcast.mp3`;
}

export function buildMidiFile(events, tempo = 80) {
  const ticksPerQuarter = 480;
  const microsecondsPerQuarter = Math.round(60000000 / tempo);
  const timedEvents = [];

  for (const event of events) {
    const startTick = Math.max(0, Math.round((event.time * tempo / 60) * ticksPerQuarter));
    const endTick = Math.max(startTick + 1, Math.round(((event.time + event.duration) * tempo / 60) * ticksPerQuarter));
    timedEvents.push({ tick: startTick, type: "on", midi: event.midi });
    timedEvents.push({ tick: endTick, type: "off", midi: event.midi });
  }

  timedEvents.sort((a, b) => a.tick - b.tick || (a.type === "off" ? -1 : 1));

  const track = [];
  track.push(0x00, 0xff, 0x51, 0x03, (microsecondsPerQuarter >> 16) & 0xff, (microsecondsPerQuarter >> 8) & 0xff, microsecondsPerQuarter & 0xff);
  track.push(0x00, 0xc0, 0x21);

  let previousTick = 0;
  for (const event of timedEvents) {
    writeVariableLength(track, event.tick - previousTick);
    previousTick = event.tick;
    if (event.type === "on") track.push(0x90, event.midi, 92);
    else track.push(0x80, event.midi, 0);
  }
  track.push(0x00, 0xff, 0x2f, 0x00);

  const bytes = [];
  writeAscii(bytes, "MThd");
  writeUint32(bytes, 6);
  writeUint16(bytes, 0);
  writeUint16(bytes, 1);
  writeUint16(bytes, ticksPerQuarter);
  writeAscii(bytes, "MTrk");
  writeUint32(bytes, track.length);
  bytes.push(...track);
  return new Uint8Array(bytes);
}

export function stopSongMidi() {
  state.midiTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
  state.midiTimeouts = [];
  if (state.midiStopTimer) window.clearTimeout(state.midiStopTimer);
  state.midiStopTimer = null;
  state.midiNodes.forEach((node) => {
    try {
      node.stop(0);
    } catch {
      try {
        node.disconnect();
      } catch {}
    }
  });
  state.midiNodes = [];
  if (state.audioContext && state.audioContext.state !== "closed") {
    state.audioContext.close().catch(() => {});
  }
  state.audioContext = null;
  state.midiMaster = null;
  state.midiSamples = null;
  state.bassBuffers.clear();
  state.isMidiPlaying = false;
  state.midiMode = null;
  if (playBassMidiButton) playBassMidiButton.textContent = uiText("bassMidi");
  if (playSongMidiButton) playSongMidiButton.textContent = uiText("fullSongMidi");
}

export function stopMetronome() {
  if (state.metronomeInterval) window.clearInterval(state.metronomeInterval);
  state.metronomeInterval = null;
  state.metronomeTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
  state.metronomeTimeouts = [];
  if (state.metronomeContext && state.metronomeContext.state !== "closed") {
    state.metronomeContext.close().catch(() => {});
  }
  state.metronomeContext = null;
  state.isMetronomePlaying = false;
  if (metronomeButton) metronomeButton.textContent = `Metronomo ${getPracticeTempo()} BPM`;
}

export function trackMidiNode(node) {
  state.midiNodes.push(node);
  node.addEventListener("ended", () => {
    state.midiNodes = state.midiNodes.filter((item) => item !== node);
  }, { once: true });
  return node;
}

export function ensureMidiMaster(audioContext) {
  if (state.midiMaster) return state.midiMaster;
  const compressor = audioContext.createDynamicsCompressor();
  const masterGain = audioContext.createGain();
  compressor.threshold.setValueAtTime(-18, audioContext.currentTime);
  compressor.knee.setValueAtTime(18, audioContext.currentTime);
  compressor.ratio.setValueAtTime(4, audioContext.currentTime);
  compressor.attack.setValueAtTime(0.004, audioContext.currentTime);
  compressor.release.setValueAtTime(0.18, audioContext.currentTime);
  masterGain.gain.setValueAtTime(0.78, audioContext.currentTime);
  compressor.connect(masterGain);
  masterGain.connect(audioContext.destination);
  state.midiMaster = compressor;
  return compressor;
}

function createSampleBuffer(audioContext, duration, render) {
  const sampleRate = audioContext.sampleRate;
  const buffer = audioContext.createBuffer(1, Math.ceil(duration * sampleRate), sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) {
    const time = index / sampleRate;
    data[index] = render(time, duration);
  }
  return buffer;
}

function noiseAt(index) {
  const value = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return (value - Math.floor(value)) * 2 - 1;
}

function createBassStringBuffer(audioContext, midi, duration) {
  const sampleRate = audioContext.sampleRate;
  const frequency = midiToFrequency(midi);
  const length = Math.ceil(duration * sampleRate);
  const delay = Math.max(2, Math.round(sampleRate / frequency));
  const ring = new Float32Array(delay);
  const buffer = audioContext.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  const damping = 0.497 + Math.max(0, 55 - midi) * 0.00075;
  const brightness = Math.max(0.09, Math.min(0.28, 0.29 - (midi - 40) * 0.005));
  const pickupBlend = Math.max(0.18, Math.min(0.42, 0.36 - (midi - 40) * 0.003));

  for (let index = 0; index < delay; index += 1) {
    const pickShape = 1 - Math.abs((index / delay) * 2 - 1);
    const fingerPull = Math.sin(Math.PI * 2 * index / delay) * 0.22;
    ring[index] = (noiseAt(index + midi * 101) * 0.62 + fingerPull) * (0.38 + pickShape * 0.62);
  }

  let previous = 0;
  let lowPassed = 0;
  for (let index = 0; index < length; index += 1) {
    const ringIndex = index % delay;
    const nextIndex = (ringIndex + 1) % delay;
    const averaged = (ring[ringIndex] + ring[nextIndex]) * damping;
    const stringValue = averaged * (1 - brightness) + ring[ringIndex] * brightness;
    ring[ringIndex] = stringValue;

    const time = index / sampleRate;
    const attack = Math.min(1, time / 0.011);
    const pluckClick = Math.exp(-time * 95) * (noiseAt(index + midi * 37) * 0.08 + Math.sin(Math.PI * 2 * 1400 * time) * 0.035);
    const fretClack = Math.sin(Math.PI * 2 * (820 + midi * 4) * time) * Math.exp(-time * 34) * 0.032;
    const bridgeHarmonic = Math.sin(Math.PI * 2 * frequency * 2 * time) * Math.exp(-time * 4.8) * 0.13;
    const neckBody = Math.sin(Math.PI * 2 * frequency * 0.5 * time) * Math.exp(-time * 1.1) * 0.035;
    const release = Math.min(1, Math.max(0, (duration - time) / 0.11));
    const sustainShape = 0.42 + 0.58 * Math.exp(-time * 0.95);
    lowPassed += (stringValue - lowPassed) * pickupBlend;
    const pickup = lowPassed * 0.82 + previous * 0.18;
    const raw = pickup + bridgeHarmonic + neckBody + pluckClick + fretClack;
    data[index] = Math.tanh(raw * 1.75) * attack * release * sustainShape * 0.92;
    previous = pickup;
  }

  return buffer;
}

export function getBassBuffer(audioContext, midi, duration) {
  const key = `${Math.round(midi)}:${audioContext.sampleRate}:${duration.toFixed(2)}`;
  if (!state.bassBuffers.has(key)) {
    state.bassBuffers.set(key, createBassStringBuffer(audioContext, midi, duration));
  }
  return state.bassBuffers.get(key);
}

export function ensureMidiSamples(audioContext) {
  if (state.midiSamples) return state.midiSamples;
  const samples = {
    chord: createSampleBuffer(audioContext, 2.6, (time) => {
      const attack = Math.min(1, time / 0.08);
      const decay = Math.exp(-time * 0.75);
      return (
        Math.sin(Math.PI * 2 * 220 * time) * 0.3
        + Math.sin(Math.PI * 2 * 330 * time) * 0.2
        + Math.sin(Math.PI * 2 * 440 * time) * 0.12
      ) * attack * decay * 0.35;
    }),
    kick: createSampleBuffer(audioContext, 0.42, (time) => {
      const frequency = 52 + 70 * Math.exp(-time * 22);
      return Math.sin(Math.PI * 2 * frequency * time) * Math.exp(-time * 11) * 0.95;
    }),
    snare: createSampleBuffer(audioContext, 0.28, (time) => {
      const index = Math.floor(time * audioContext.sampleRate);
      const noise = noiseAt(index) * Math.exp(-time * 18);
      const tone = Math.sin(Math.PI * 2 * 185 * time) * Math.exp(-time * 12);
      return (noise * 0.55 + tone * 0.22) * 0.8;
    }),
    hat: createSampleBuffer(audioContext, 0.1, (time) => {
      const index = Math.floor(time * audioContext.sampleRate);
      return noiseAt(index) * Math.exp(-time * 55) * 0.34;
    }),
    click: createSampleBuffer(audioContext, 0.08, (time) => {
      return Math.sin(Math.PI * 2 * 1600 * time) * Math.exp(-time * 48) * 0.45;
    })
  };
  state.midiSamples = samples;
  return samples;
}

export function playSample(audioContext, buffer, start, duration, playbackRate, gainValue, output, options = {}) {
  const source = trackMidiNode(audioContext.createBufferSource());
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  source.buffer = buffer;
  source.playbackRate.setValueAtTime(playbackRate, start);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(options.filterFrequency || 3200, start);
  filter.Q.setValueAtTime(options.filterQ || 0.4, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + (options.attack || 0.01));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(output);
  source.start(start);
  source.stop(start + duration + 0.02);
}

export function playSoundFontSample(audioContext, instrument, midi, start, duration, gainValue, output, options = {}) {
  const buffer = state.soundFontBuffers.get(`${instrument}:${midiToSoundFontNote(midi)}`);
  if (!buffer) return false;
  const source = trackMidiNode(audioContext.createBufferSource());
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(options.filterFrequency || 9000, start);
  filter.Q.setValueAtTime(options.filterQ || 0.3, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + (options.attack || 0.006));
  gain.gain.setValueAtTime(gainValue * (options.sustain || 0.88), Math.max(start + 0.02, start + duration - 0.08));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(output);
  source.start(start);
  source.stop(start + duration + 0.08);
  return true;
}

function envelope(gain, start, peak, attack, decay, sustain, release, end) {
  gain.gain.cancelScheduledValues(start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, sustain), start + attack + decay);
  gain.gain.setValueAtTime(Math.max(0.0001, sustain), Math.max(start + attack + decay, end - release));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
}

function playClick(audioContext, event, startTime, output) {
  const samples = ensureMidiSamples(audioContext);
  const noteStart = startTime + event.time;
  playSample(audioContext, samples.click, noteStart, 0.07, event.midi >= 72 ? 1.35 : 1, 0.65, output);
}

function playDrum(audioContext, event, startTime, output) {
  const noteStart = startTime + event.time;
  const samples = ensureMidiSamples(audioContext);
  if (event.drum === "kick") playSample(audioContext, samples.kick, noteStart, 0.34, 1, 0.95, output);
  else if (event.drum === "snare") playSample(audioContext, samples.snare, noteStart, 0.22, 1, 0.55, output);
  else playSample(audioContext, samples.hat, noteStart, 0.08, 1, 0.42, output);
}

function playChord(audioContext, event, startTime, output) {
  const noteStart = startTime + event.time;
  if (hasSoundFontSample(SOUNDFONT_INSTRUMENTS.chord, event.midi) && playSoundFontSample(audioContext, SOUNDFONT_INSTRUMENTS.chord, event.midi, noteStart, Math.max(0.25, event.duration * 0.92), 0.38, output, {
    attack: 0.018,
    filterFrequency: 4200,
    sustain: 0.72
  })) return;
  const samples = ensureMidiSamples(audioContext);
  const playbackRate = midiToFrequency(event.midi) / 220;
  playSample(audioContext, samples.chord, noteStart, Math.max(0.25, event.duration * 0.92), playbackRate, 0.42, output);
}

function createSoftClipCurve(amount = 1) {
  const samples = 1024;
  const curve = new Float32Array(samples);
  for (let index = 0; index < samples; index += 1) {
    const input = (index / (samples - 1)) * 2 - 1;
    curve[index] = Math.tanh(input * amount);
  }
  return curve;
}

export function playBass(audioContext, event, startTime, output) {
  const noteStart = startTime + event.time;
  const noteDuration = Math.max(0.18, event.duration * 0.96);
  if (hasSoundFontSample(SOUNDFONT_INSTRUMENTS.bass, event.midi) && playSoundFontSample(audioContext, SOUNDFONT_INSTRUMENTS.bass, event.midi, noteStart, noteDuration, 0.92, output, {
    attack: 0.004,
    filterFrequency: 3200,
    filterQ: 0.6,
    sustain: 0.82
  })) return;
  const bassBuffer = getBassBuffer(audioContext, event.midi, Math.min(2.4, noteDuration + 0.34));
  const source = trackMidiNode(audioContext.createBufferSource());
  const amp = audioContext.createGain();
  const inputTrim = audioContext.createGain();
  const preamp = audioContext.createWaveShaper();
  const lowCut = audioContext.createBiquadFilter();
  const tone = audioContext.createBiquadFilter();
  const lowShelf = audioContext.createBiquadFilter();
  const lowMid = audioContext.createBiquadFilter();
  const presence = audioContext.createBiquadFilter();
  const cabinet = audioContext.createBiquadFilter();
  const bassCompressor = audioContext.createDynamicsCompressor();
  const sub = trackMidiNode(audioContext.createOscillator());
  const subGain = audioContext.createGain();
  const subEnd = noteStart + noteDuration;

  source.buffer = bassBuffer;
  inputTrim.gain.setValueAtTime(0.86, noteStart);
  preamp.curve = createSoftClipCurve(1.35);
  preamp.oversample = "2x";
  lowCut.type = "highpass";
  lowCut.frequency.setValueAtTime(35, noteStart);
  lowCut.Q.setValueAtTime(0.62, noteStart);
  tone.type = "lowpass";
  tone.frequency.setValueAtTime(2200, noteStart);
  tone.Q.setValueAtTime(0.58, noteStart);
  lowShelf.type = "lowshelf";
  lowShelf.frequency.setValueAtTime(105, noteStart);
  lowShelf.gain.setValueAtTime(4.2, noteStart);
  lowMid.type = "peaking";
  lowMid.frequency.setValueAtTime(240, noteStart);
  lowMid.Q.setValueAtTime(0.72, noteStart);
  lowMid.gain.setValueAtTime(2.1, noteStart);
  presence.type = "peaking";
  presence.frequency.setValueAtTime(860, noteStart);
  presence.Q.setValueAtTime(0.9, noteStart);
  presence.gain.setValueAtTime(3.4, noteStart);
  cabinet.type = "lowpass";
  cabinet.frequency.setValueAtTime(3600, noteStart);
  cabinet.Q.setValueAtTime(0.38, noteStart);
  bassCompressor.threshold.setValueAtTime(-23, noteStart);
  bassCompressor.knee.setValueAtTime(18, noteStart);
  bassCompressor.ratio.setValueAtTime(5.5, noteStart);
  bassCompressor.attack.setValueAtTime(0.006, noteStart);
  bassCompressor.release.setValueAtTime(0.16, noteStart);
  amp.gain.setValueAtTime(0.0001, noteStart);
  amp.gain.exponentialRampToValueAtTime(0.95, noteStart + 0.012);
  amp.gain.setValueAtTime(0.74, Math.max(noteStart + 0.04, subEnd - 0.1));
  amp.gain.exponentialRampToValueAtTime(0.0001, subEnd);

  source.connect(inputTrim);
  inputTrim.connect(preamp);
  preamp.connect(lowCut);
  lowCut.connect(tone);
  tone.connect(lowShelf);
  lowShelf.connect(lowMid);
  lowMid.connect(presence);
  presence.connect(cabinet);
  cabinet.connect(bassCompressor);
  bassCompressor.connect(amp);
  amp.connect(output);
  source.start(noteStart);
  source.stop(subEnd + 0.04);

  sub.type = "sine";
  sub.frequency.setValueAtTime(midiToFrequency(event.midi), noteStart);
  envelope(subGain, noteStart, 0.07, 0.02, 0.12, 0.028, 0.08, subEnd);
  sub.connect(subGain);
  subGain.connect(output);
  sub.start(noteStart);
  sub.stop(subEnd + 0.03);
}

export function playMidiEvent(audioContext, event, startTime, output) {
  if (event.click) playClick(audioContext, event, startTime, output);
  else if (event.drum) playDrum(audioContext, event, startTime, output);
  else if (event.chord) playChord(audioContext, event, startTime, output);
  else playBass(audioContext, event, startTime, output);
}

export function withTimeout(promise, timeoutMs) {
  return Promise.race([
    promise,
    new Promise((resolve) => window.setTimeout(resolve, timeoutMs))
  ]);
}

export function playMetronomeTick(audioContext, startTime, accented) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  osc.type = accented ? "triangle" : "sine";
  osc.frequency.setValueAtTime(accented ? 1760 : 1320, startTime);
  filter.type = "highpass";
  filter.frequency.setValueAtTime(680, startTime);
  filter.Q.setValueAtTime(0.6, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(accented ? 0.24 : 0.14, startTime + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.07);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  osc.start(startTime);
  osc.stop(startTime + 0.09);
}

export async function playMetronome() {
  if (state.isMetronomePlaying) {
    stopMetronome();
    return;
  }
  const lesson = lessons[state.currentLesson];
  const tempo = getPracticeTempo();
  const beatSeconds = 60 / tempo;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    authMessage.textContent = "Este navegador no soporta audio para el metronomo.";
    return;
  }
  stopMetronome();
  state.metronomeContext ||= new AudioContextClass();
  if (state.metronomeContext.state === "suspended") await state.metronomeContext.resume();
  if (state.metronomeContext.state === "closed") {
    state.metronomeContext = new AudioContextClass();
    if (state.metronomeContext.state === "suspended") await state.metronomeContext.resume();
  }
  state.isMetronomePlaying = true;
  if (metronomeButton) metronomeButton.textContent = `Detener metronomo (${tempo} BPM)`;

  const startTime = state.metronomeContext.currentTime + 0.05;
  let beatIndex = 0;
  const tick = () => {
    if (!state.isMetronomePlaying || !state.metronomeContext || state.metronomeContext.state === "closed") return;
    const scheduledTime = state.metronomeContext.currentTime + 0.03;
    playMetronomeTick(state.metronomeContext, scheduledTime, beatIndex % 4 === 0);
    beatIndex += 1;
  };

  playMetronomeTick(state.metronomeContext, startTime, true);
  beatIndex = 1;
  state.metronomeInterval = window.setInterval(tick, Math.max(120, beatSeconds * 1000));
}

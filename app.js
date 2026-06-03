import {
  ALPHATAB_FONT_URL,
  ALPHATAB_SCRIPT_URL,
  ALPHATAB_SOUNDFONT_URL,
  COUNT_IN_BEATS,
  DEFAULT_SONG_TIMING,
  FULL_SONG_REPEATS
} from "./frontend/constants.js";
import {
  createSongTiming,
  escapeHtml,
  midiToFrequency,
  midiToSoundFontNote,
  noteNameForMidi,
  sanitizeFeedbackHtml
} from "./frontend/utils.js";
import { alphaTabRepertoireData, lessons } from "./frontend/lesson-data.js";
import { getTheoryLesson, theoryLessons } from "./frontend/theory-data.js";
import {
  getInitialLanguage,
  localizeLesson,
  localizeRepertoireData,
  localizeSong,
  saveLanguage,
  t,
  translateStaticDom
} from "./frontend/i18n.js";
import { renderLessonAlphaTabExercise } from "./frontend/modules/alphatab-manager.js";
import { drawBassCanvas } from "./frontend/modules/ui-manager.js";
import { startTuner, stopTuner } from "./frontend/modules/tuner-manager.js";
import { tunerToggle } from "./frontend/app-dom.js";
import { buildLessonPodcastScript } from "./frontend/modules/podcast-manager.js";
import {
  slugifyFileName,
  stringMidi,
  transposeTab,
  parseTabLayout,
  clearTabNotes,
  playablePositionForMidi,
  renderTabFromEvents,
  simplifyTabByPulse,
  ghostNoteTab,
  octaveRegisterTab,
  rootFifthAnchorTab,
  chromaticApproachTab,
  rotateSegment,
  rotateTab
} from "./frontend/modules/tab-manager.js";
import { state, uiText, lessonText, SESSION_KEY, DEMO_USER_KEY } from "./frontend/app-state.js";
import {
  severityClassForPair,
  pairStatusLabel,
  clearAudioMarkers,
  buildMarkerEvents,
  syncActiveAudioMarker,
  renderAudioMarkers,
  renderAnalysisDetail,
  renderVisualTabFeedback,
  renderFeedback as renderFeedbackModule,
  resetFeedbackPanel
} from "./frontend/modules/analysis-manager.js";
import {
  loadStoredSession,
  getStoredDemoUserId,
  setStoredDemoUserId,
  saveStoredSession,
  usesLocalSessionPicker,
  authHeaders,
  fetchJson,
  fetchConfig,
  supabaseAuthRequest,
  signIn,
  signUp,
  ensureProfile,
  renderAuthUi,
  renderSessionMeta,
  renderDemoUsers
} from "./frontend/modules/auth-manager.js";

const $ = (selector) => document.querySelector(selector);

const SOUNDFONT_BASE_URL = "https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/";
const SOUNDFONT_INSTRUMENTS = {
  bass: "electric_bass_finger",
  chord: "acoustic_grand_piano"
};

function getSongTiming(song) {
  return {
    beatsPerBar: song?.timing?.beatsPerBar || DEFAULT_SONG_TIMING.beatsPerBar,
    subdivisionsPerBeat: song?.timing?.subdivisionsPerBeat || DEFAULT_SONG_TIMING.subdivisionsPerBeat,
    countInBeats: song?.timing?.countInBeats || COUNT_IN_BEATS
  };
}

function getPracticeTempo() {
  const lessonTempo = lessons[state.currentLesson]?.tempo || 80;
  const tempo = Number(state.practiceTempo || lessonTempo);
  return Math.max(35, Math.min(220, Number.isFinite(tempo) ? Math.round(tempo) : lessonTempo));
}

function getActiveLessonTab(lesson = lessons[state.currentLesson], lessonIndex = state.currentLesson) {
  return state.exerciseVariants.get(lessonIndex)?.tab || lesson?.tab || "";
}

function getActiveVariantLabel(lessonIndex = state.currentLesson) {
  return state.exerciseVariants.get(lessonIndex)?.label || "";
}

function generateExerciseVariant() {
  const lesson = lessons[state.currentLesson];
  if (!lesson?.tab?.trim()) return;
  const previousCount = state.exerciseVariantCounts.get(state.currentLesson) || 0;
  const variants = [
    { label: state.language === "en" ? "Root-fifth anchor variation" : "Variante ancla raiz-quinta", tab: rootFifthAnchorTab(lesson.tab) },
    { label: state.language === "en" ? "Octave register variation" : "Variante de octavas y registro", tab: octaveRegisterTab(lesson.tab) },
    { label: state.language === "en" ? "Muting and ghost-note variation" : "Variante de muting y ghost notes", tab: ghostNoteTab(lesson.tab) },
    { label: state.language === "en" ? "Chromatic approach variation" : "Variante de aproximacion cromatica", tab: chromaticApproachTab(lesson.tab) },
    { label: state.language === "en" ? "Pulse simplification variation" : "Variante de pulso simplificado", tab: simplifyTabByPulse(lesson.tab) },
    { label: state.language === "en" ? "Variation shifted 1 subdivision" : "Variante desplazada 1 subdivision", tab: rotateTab(lesson.tab, 1) },
    { label: state.language === "en" ? "Variation +2 semitones" : "Variante +2 semitonos", tab: transposeTab(lesson.tab, 2) },
    { label: state.language === "en" ? "Variation -2 semitones" : "Variante -2 semitonos", tab: transposeTab(lesson.tab, -2) }
  ];
  const variant = variants[previousCount % variants.length];
  state.exerciseVariantCounts.set(state.currentLesson, previousCount + 1);
  state.exerciseVariants.set(state.currentLesson, variant);
  stopSongMidi();
  renderLesson();
}

function resetExerciseVariant() {
  state.exerciseVariants.delete(state.currentLesson);
  stopSongMidi();
  renderLesson();
}

function parseSongTab(tab, tempo = 80, timing = DEFAULT_SONG_TIMING) {
  const lines = String(tab || "").split("\n");
  const stringLines = lines
    .map((line) => {
      const match = line.match(/^([EADG])\|(.*)$/);
      return match ? { stringName: match[1], body: match[2] } : null;
    })
    .filter(Boolean);
  const beatsPerBar = timing?.beatsPerBar || DEFAULT_SONG_TIMING.beatsPerBar;
  const subdivisionsPerBeat = timing?.subdivisionsPerBeat || DEFAULT_SONG_TIMING.subdivisionsPerBeat;
  const beatSeconds = 60 / tempo;
  const events = [];
  const barSegments = stringLines.map(({ body }) => {
    const segs = body.split("|");
    if (segs.length > 1 && segs.at(-1) === "") segs.pop();
    return segs.length ? segs : [""];
  });
  const barCount = Math.max(0, ...barSegments.map((segments) => segments.length));
  const barSubdivisions = beatsPerBar * subdivisionsPerBeat;
  const QUANTIZE_VALUES = [16, 12, 8, 6, 4, 3, 2, 1];
  const quantizeSixteenths = (s) => {
    for (const v of QUANTIZE_VALUES) if (v <= s) return v;
    return 1;
  };
  const isColumnChar = (ch) => ch === "-" || ch === "x" || ch === "X" || ch === " " || /[hp/\\]/.test(ch);

  for (let barIndex = 0; barIndex < barCount; barIndex += 1) {
    const rawEvents = [];
    let barLen = 0;
    for (const { stringName } of stringLines) {
      const body = barSegments.find((segments, idx) => stringLines[idx].stringName === stringName)?.[barIndex] || "";
      barLen = Math.max(barLen, body.length);
      let column = 0;
      for (let index = 0; index < body.length; index += 1) {
        const char = body[index];
        if (/\d/.test(char)) {
          const startColumn = column;
          let fretText = char;
          while (/\d/.test(body[index + 1] || "")) {
            index += 1;
            fretText += body[index];
          }
          rawEvents.push({ stringName, startColumn, fret: Number(fretText) });
          column += fretText.length;
        } else if (isColumnChar(char)) {
          column += 1;
        }
      }
    }
    if (!rawEvents.length) continue;

    const usefulColumns = Math.max(1, barLen);
    const columnToBeat = barSubdivisions / usefulColumns;
    const nextOnString = new Map();
    for (const stringName of new Set(rawEvents.map((e) => e.stringName))) {
      const cols = rawEvents.filter((e) => e.stringName === stringName).map((e) => e.startColumn);
      nextOnString.set(stringName, cols.sort((a, b) => a - b));
    }

    for (const ev of rawEvents) {
      const sameStringCols = nextOnString.get(ev.stringName) || [];
      const nextAttack = sameStringCols.find((c) => c > ev.startColumn);
      const nextCol = nextAttack ?? barLen;
      const rawGapCols = Math.max(1, nextCol - ev.startColumn);
      const sixteenths = Math.max(1, Math.round(rawGapCols * columnToBeat));
      const noteSixteenths = quantizeSixteenths(sixteenths);
      const noteBeats = noteSixteenths / subdivisionsPerBeat;
      const eventBeat = (barIndex * beatsPerBar) + (ev.startColumn * columnToBeat / subdivisionsPerBeat);
      events.push({
        time: eventBeat * beatSeconds,
        duration: noteBeats * beatSeconds,
        midi: stringMidi[ev.stringName] + ev.fret
      });
    }
  }

  if (events.length) {
    return events.sort((a, b) => a.time - b.time || a.midi - b.midi);
  }

  const fallbackStepSeconds = beatSeconds / 2;
  for (const { stringName, body } of stringLines) {
    let column = 0;
    for (let index = 0; index < body.length; index += 1) {
      const char = body[index];
      if (/\d/.test(char)) {
        let fretText = char;
        while (/\d/.test(body[index + 1] || "")) {
          index += 1;
          fretText += body[index];
        }
        const fret = Number(fretText);
        events.push({
          time: column * fallbackStepSeconds,
          duration: fallbackStepSeconds * Math.max(2.2, fretText.length * 1.1),
          midi: stringMidi[stringName] + fret
        });
        column += fretText.length;
      } else if (isColumnChar(char)) {
        column += 1;
      }
    }
  }

  return events.sort((a, b) => a.time - b.time || a.midi - b.midi);
}

function songDuration(events) {
  if (!events.length) return 0;
  return Math.max(...events.map((event) => event.time + event.duration));
}

function getTabBarCount(tab) {
  const counts = String(tab || "").split("\n")
    .map((line) => line.match(/^[EADG]\|(.*)$/)?.[1])
    .filter(Boolean)
    .map((body) => body.split("|").length);
  return Math.max(1, ...counts);
}

function loopDurationForTab(tab, tempo = 80, timing = DEFAULT_SONG_TIMING, events = []) {
  const beatSeconds = 60 / tempo;
  const beatsPerBar = timing?.beatsPerBar || DEFAULT_SONG_TIMING.beatsPerBar;
  const barsDuration = getTabBarCount(tab) * beatsPerBar * beatSeconds;
  return Math.max(barsDuration, songDuration(events), beatsPerBar * beatSeconds);
}

function staffStepForMidi(midi) {
  const name = noteNameForMidi(midi);
  const match = name.match(/^([A-G])#?(-?\d+)$/);
  if (!match) return 0;
  const [, letter, octaveRaw] = match;
  const letterIndex = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 }[letter];
  const octave = Number(octaveRaw);
  const g2Index = 2 * 7 + 4;
  return octave * 7 + letterIndex - g2Index;
}

function staffFigureForBeats(beats) {
  if (beats >= 3.5) return "whole";
  if (beats >= 1.5) return "half";
  if (beats >= 0.75) return "quarter";
  if (beats >= 0.375) return "eighth";
  return "sixteenth";
}

function staffFigureLabel(figure) {
  const labels = state.language === "en"
    ? { whole: "whole", half: "half", quarter: "quarter", eighth: "eighth", sixteenth: "sixteenth" }
    : { whole: "redonda", half: "blanca", quarter: "negra", eighth: "corchea", sixteenth: "semicorchea" };
  return labels[figure] || labels.quarter;
}

function staffFigureBeats(events, index, tempo) {
  const beatSeconds = 60 / tempo;
  const current = events[index];
  const next = events.find((event, eventIndex) => eventIndex > index && event.time > current.time + 0.001);
  const previous = [...events].slice(0, index).reverse().find((event) => current.time > event.time + 0.001);
  const seconds = next
    ? next.time - current.time
    : previous
      ? current.time - previous.time
      : beatSeconds;
  return Math.max(0.25, seconds / beatSeconds);
}

function renderStaffNoteFigure({ figure, x, y }) {
  const openHead = figure === "whole" || figure === "half";
  const headClass = openHead ? "staff-note staff-note-open" : "staff-note";
  const noteHead = `<ellipse cx="${x}" cy="${y}" rx="9" ry="6" class="${headClass}" transform="rotate(-18 ${x} ${y})"></ellipse>`;
  if (figure === "whole") return noteHead;

  const stemUp = y >= 50;
  const stemX = stemUp ? x + 8 : x - 8;
  const stemEndY = stemUp ? y - 34 : y + 34;
  const stem = `<line x1="${stemX}" y1="${y}" x2="${stemX}" y2="${stemEndY}" class="staff-stem" />`;
  if (figure === "quarter" || figure === "half") return `${noteHead}${stem}`;

  const flagDirection = stemUp ? 1 : -1;
  const flagStartY = stemEndY;
  const firstFlag = `<path d="M ${stemX} ${flagStartY} c ${12 * flagDirection} 5, ${15 * flagDirection} 15, ${3 * flagDirection} 21" class="staff-flag" />`;
  const secondFlag = figure === "sixteenth"
    ? `<path d="M ${stemX} ${flagStartY + (stemUp ? 8 : -8)} c ${12 * flagDirection} 5, ${15 * flagDirection} 15, ${3 * flagDirection} 21" class="staff-flag" />`
    : "";
  return `${noteHead}${stem}${firstFlag}${secondFlag}`;
}

function renderBassClefStaff(tab, tempo = 80) {
  if (!lessonStaff) return;
  const events = parseSongTab(tab, tempo, createSongTiming({ countInBeats: 0 })).slice(0, 24);
  if (!events.length) {
    lessonStaff.innerHTML = `<p class="helper-text">${state.language === "en" ? "No notes to show on the staff." : "Sin notas para mostrar en pentagrama."}</p>`;
    return;
  }

  const width = Math.max(520, 120 + events.length * 42);
  const lineGap = 12;
  const topLineY = 32;
  const bottomLineY = topLineY + lineGap * 4;
  const bottomLineStep = 0; // G2, bottom line in bass clef.
  const noteY = (midi) => bottomLineY - (staffStepForMidi(midi) - bottomLineStep) * (lineGap / 2);
  const noteItems = events.map((event, index) => {
    const x = 86 + index * 42;
    const y = noteY(event.midi);
    const noteName = noteNameForMidi(event.midi);
    const figure = staffFigureForBeats(staffFigureBeats(events, index, tempo));
    const accidental = noteName.includes("#")
      ? `<text x="${x - 20}" y="${y + 5}" class="staff-accidental">#</text>`
      : "";
    const ledgerYs = [];
    for (let ledgerY = bottomLineY + lineGap; ledgerY <= y + 1; ledgerY += lineGap) ledgerYs.push(ledgerY);
    for (let ledgerY = topLineY - lineGap; ledgerY >= y - 1; ledgerY -= lineGap) ledgerYs.push(ledgerY);
    const ledgers = ledgerYs.map((ledgerY) => `<line x1="${x - 12}" y1="${ledgerY}" x2="${x + 12}" y2="${ledgerY}" class="staff-ledger" />`).join("");
    return `
      ${ledgers}
      ${accidental}
      ${renderStaffNoteFigure({ figure, x, y })}
      <text x="${x}" y="${bottomLineY + 22}" class="staff-figure-label">${staffFigureLabel(figure)}</text>
      <text x="${x}" y="${bottomLineY + 34}" class="staff-note-label">${escapeHtml(noteName)}</text>
    `;
  }).join("");

  const lines = Array.from({ length: 5 }, (_, index) => {
    const y = topLineY + index * lineGap;
    return `<line x1="58" y1="${y}" x2="${width - 24}" y2="${y}" class="staff-line" />`;
  }).join("");

  lessonStaff.innerHTML = `
    <svg viewBox="0 0 ${width} 116" role="img" aria-label="${escapeHtml(uiText("staffAria"))}">
      ${lines}
      <text x="18" y="${topLineY + 39}" class="bass-clef">𝄢</text>
      ${noteItems}
    </svg>
  `;
}

function buildCompleteSongEvents(events, tempo = 80, repeats = FULL_SONG_REPEATS, timing = DEFAULT_SONG_TIMING, loopDuration = null) {
  const beatSeconds = 60 / tempo;
  const sourceDuration = songDuration(events);
  const loopSeconds = loopDuration || Math.max(sourceDuration, beatSeconds * (timing?.beatsPerBar || DEFAULT_SONG_TIMING.beatsPerBar));
  const completeEvents = [];

  for (let beat = 0; beat < (timing?.countInBeats || COUNT_IN_BEATS); beat += 1) {
    completeEvents.push({
      time: beat * beatSeconds,
      duration: beatSeconds * 0.18,
      midi: beat === 0 ? 72 : 60,
      click: true
    });
  }

  const songStart = (timing?.countInBeats || COUNT_IN_BEATS) * beatSeconds;
  for (let repeat = 0; repeat < repeats; repeat += 1) {
    const offset = songStart + repeat * loopSeconds;
    events.forEach((event) => {
      completeEvents.push({ ...event, time: event.time + offset });
    });
  }

  return completeEvents.sort((a, b) => a.time - b.time || a.midi - b.midi);
}

function buildFullSongEvents(events, tempo = 80, timing = DEFAULT_SONG_TIMING) {
  const fullMidiTab = getFullMidiTab(lessons[state.currentLesson]);
  const loopDuration = loopDurationForTab(fullMidiTab, tempo, timing, events);
  const completeEvents = buildCompleteSongEvents(events, tempo, FULL_SONG_REPEATS, timing, loopDuration);
  const beatSeconds = 60 / tempo;
  const songStart = (timing?.countInBeats || COUNT_IN_BEATS) * beatSeconds;
  const songLength = loopDuration * FULL_SONG_REPEATS;
  const totalBeats = Math.ceil(songLength / beatSeconds);
  const firstBassMidi = events[0]?.midi || 40;
  const chordRoot = Math.max(48, Math.min(60, firstBassMidi + 12));

  for (let beat = 0; beat < totalBeats; beat += 1) {
    const time = songStart + beat * beatSeconds;
    const beatsPerBar = timing?.beatsPerBar || DEFAULT_SONG_TIMING.beatsPerBar;
    const beatInBar = beat % beatsPerBar;
    completeEvents.push({ time, duration: 0.07, midi: 42, drum: "hat" });
    if (beatInBar === 0 || beatInBar === 2) {
      completeEvents.push({ time, duration: 0.11, midi: 36, drum: "kick" });
    }
    if (beatInBar === 1 || beatInBar === 3) {
      completeEvents.push({ time, duration: 0.08, midi: 38, drum: "snare" });
    }
    if (beatInBar === 0) {
      [0, 7, 12].forEach((offset) => {
        completeEvents.push({ time, duration: beatSeconds * 3.6, midi: chordRoot + offset, chord: true });
      });
    }
  }

  return completeEvents.sort((a, b) => a.time - b.time || a.midi - b.midi);
}

function buildExerciseBassEvents(lesson) {
  const timing = createSongTiming({ countInBeats: COUNT_IN_BEATS });
  const tempo = getPracticeTempo();
  const activeTab = getActiveLessonTab(lesson);
  const baseEvents = parseSongTab(activeTab, tempo, timing);
  return buildCompleteSongEvents(baseEvents, tempo, 3, timing, loopDurationForTab(activeTab, tempo, timing, baseEvents));
}

function downloadSongMidi() {
  const lesson = lessons[state.currentLesson];
  const fullMidiTab = getFullMidiTab(lesson);
  if (!fullMidiTab?.trim()) {
    alphaTabStatus.textContent = "No hay tablatura disponible para generar MIDI.";
    return;
  }
  const tempo = getPracticeTempo();
  const timing = getSongTiming(lesson.song);
  const baseEvents = parseSongTab(fullMidiTab, tempo, timing);
  const events = buildCompleteSongEvents(baseEvents, tempo, FULL_SONG_REPEATS, timing);
  if (!events.length) return;
  const midiBytes = buildMidiFile(events, tempo);
  const blob = new Blob([midiBytes], { type: "audio/midi" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${String(state.currentLesson + 1).padStart(2, "0")}-${slugifyFileName(lesson.song.title)}.mid`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);
}

function renderAlphaTabRepertoire() {
  if (!alphaTabRepertoireContainer) return;
  const repertoireData = localizeRepertoireData(alphaTabRepertoireData, state.language);
  alphaTabRepertoireContainer.innerHTML = repertoireData.map((block) => `
    <details class="alphatab-repertoire-block">
      <summary>${escapeHtml(block.title)}</summary>
      ${block.items.map((item) => `
        <div class="alphatab-repertoire-item">
          <strong>${escapeHtml(item.className)}</strong>
          <ul>
            ${item.songs.map((song) => `<li>${escapeHtml(song)}</li>`).join("")}
          </ul>
        </div>
      `).join("")}
    </details>
  `).join("");
}

function hasGeneratedSongTab(song) {
  return Boolean(song?.tab?.trim()) && !song?.songs?.length;
}

function getFullMidiTab(lesson = lessons[state.currentLesson]) {
  return hasGeneratedSongTab(lesson?.song) ? lesson.song.tab : getActiveLessonTab(lesson);
}

function formatPracticeSongs(song) {
  if (song?.songs?.length) {
    return song.songs.map((item, index) => `${index + 1}. ${item}`).join("\n");
  }
  return song?.tab || "";
}

function renderGpLibrary() {
  if (!gpLibraryList) return;
  const files = state.gpLibraryFiles;
  if (!files.length) {
    gpLibraryList.innerHTML = `<p class="helper-text">${state.language === "en" ? "No GP files in the local library." : "No hay archivos GP en la biblioteca local."}</p>`;
    return;
  }
  gpLibraryList.innerHTML = files.map((file) => `
    <button type="button" class="gp-library-item" data-gp-path="${escapeHtml(file.path)}" data-gp-source="${escapeHtml(file.source || "local")}">
      <span class="gp-library-name">${escapeHtml(file.name)}</span>
      <span class="gp-library-meta">${escapeHtml(file.source === "supabase" ? "Supabase" : file.folder || (state.language === "en" ? "Library" : "Biblioteca"))} · ${escapeHtml(file.extension || "gp")}</span>
    </button>
  `).join("");
  gpLibraryList.querySelectorAll("[data-gp-path]").forEach((button) => {
    button.addEventListener("click", () => {
      loadGpLibraryFile(button.dataset.gpPath, button.dataset.gpSource).catch((error) => {
        alphaTabStatus.textContent = error.message || "No se pudo cargar el archivo GP";
      });
    });
  });
}

async function fetchGpLibrary() {
  if (!gpLibraryList) return;
  try {
    const response = await fetch("/api/gp-files", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error || "No se pudo leer la biblioteca GP");
    state.gpLibraryFiles = Array.isArray(data.files) ? data.files : [];
    if (gpLibraryStatus) {
      gpLibraryStatus.textContent = state.gpLibraryFiles.length
        ? (state.language === "en"
            ? `${state.gpLibraryFiles.length} file${state.gpLibraryFiles.length === 1 ? "" : "s"} in ${data.source === "supabase" ? "Supabase" : "local library"}`
            : `${state.gpLibraryFiles.length} archivo${state.gpLibraryFiles.length === 1 ? "" : "s"} en ${data.source === "supabase" ? "Supabase" : "biblioteca local"}`)
        : data.error || (state.language === "en" ? "No local GP files" : "Sin archivos GP locales");
    }
    renderGpLibrary();
  } catch (error) {
    state.gpLibraryFiles = [];
    if (gpLibraryStatus) gpLibraryStatus.textContent = error.message || "No se pudo leer la biblioteca GP";
    renderGpLibrary();
  }
}

function updateAlphaTabButtons() {
  const enabled = Boolean(state.alphaTabApi);
  if (alphaTabPlayButton) alphaTabPlayButton.disabled = !enabled;
  if (alphaTabStopButton) alphaTabStopButton.disabled = !enabled;
}

function getTrackDisplayName(track) {
  return String(track?.name || track?.shortName || "").trim();
}

function normalizeAlphaTabTracks(tracks) {
  if (!tracks) return [];
  if (Array.isArray(tracks)) return tracks;
  if (typeof tracks[Symbol.iterator] === "function") return Array.from(tracks);
  return Object.values(tracks).filter(Boolean);
}

function extractAlphaTabTracks(...sources) {
  for (const source of sources) {
    const tracks = normalizeAlphaTabTracks(source?.score?.tracks || source?.tracks || source);
    if (tracks.length) return tracks;
  }
  return [];
}

function getAlphaTabApiTracks(api = state.alphaTabApi) {
  return extractAlphaTabTracks(api?.score, api);
}

function onAlphaTabEvent(event, handler) {
  if (event && typeof event.on === "function") event.on(handler);
}

function renderAlphaTabTracks() {
  if (!alphaTabTracksContainer) return;
  const tracks = state.alphaTabTracks;
  if (!tracks.length) {
    alphaTabTracksContainer.innerHTML = `<p class="helper-text">${state.language === "en" ? "No tracks loaded yet. Open a GP/MusicXML file to see them here." : "Todavía no hay pistas cargadas. Abrí un archivo GP/MusicXML para verlas acá."}</p>`;
    if (alphaTabTrackHint) alphaTabTrackHint.textContent = uiText("loadFileForTracks");
    updateAlphaTabButtons();
    return;
  }

  if (alphaTabTrackHint) {
    alphaTabTrackHint.textContent = state.alphaTabVisibleTrackIndex == null
      ? (state.language === "en" ? `${tracks.length} track${tracks.length === 1 ? "" : "s"} visible` : `${tracks.length} pista${tracks.length === 1 ? "" : "s"} visible${tracks.length === 1 ? "" : "s"}`)
      : (state.language === "en" ? `Showing track ${state.alphaTabVisibleTrackIndex + 1} of ${tracks.length}` : `Mostrando pista ${state.alphaTabVisibleTrackIndex + 1} de ${tracks.length}`);
  }

  const allTracksActive = state.alphaTabVisibleTrackIndex == null;
  const allTracksButton = `
    <div class="alphatab-track alphatab-track-all ${allTracksActive ? "is-visible" : ""}">
      <div>
        <span class="alphatab-track-index">${state.language === "en" ? "All" : "Todas"}</span>
        <span class="alphatab-track-name">${state.language === "en" ? "Full score" : "Partitura completa"}</span>
        <span class="alphatab-track-meta">${state.language === "en" ? `${tracks.length} rendered track${tracks.length === 1 ? "" : "s"}` : `${tracks.length} pista${tracks.length === 1 ? "" : "s"} renderizada${tracks.length === 1 ? "" : "s"}`}</span>
      </div>
      <button type="button" class="mini-button secondary" data-track-view="all" ${allTracksActive ? "disabled" : ""}>${state.language === "en" ? "View" : "Ver"}</button>
    </div>
  `;

  alphaTabTracksContainer.innerHTML = allTracksButton + tracks.map((track, index) => {
    const name = getTrackDisplayName(track) || `Pista ${index + 1}`;
    const isMuted = Boolean(track?.playbackInfo?.isMute);
    const isVisible = state.alphaTabVisibleTrackIndex === index;
    return `
      <div class="alphatab-track ${isMuted ? "is-muted" : ""} ${isVisible ? "is-visible" : ""}">
        <div>
          <span class="alphatab-track-index">${state.language === "en" ? "Track" : "Pista"} ${index + 1}</span>
          <span class="alphatab-track-name">${escapeHtml(name)}</span>
          <span class="alphatab-track-meta">${escapeHtml(track?.shortName || `${state.language === "en" ? "Track" : "Pista"} ${index + 1}`)} · ${isMuted ? (state.language === "en" ? "Muted" : "Muteada") : (state.language === "en" ? "Active" : "Activa")}</span>
        </div>
        <div class="alphatab-track-actions">
          <button type="button" class="mini-button secondary" data-track-view="${index}" ${isVisible ? "disabled" : ""}>${state.language === "en" ? "View" : "Ver"}</button>
          <button type="button" class="mini-button secondary" data-track-mute="${index}" aria-pressed="${isMuted ? "true" : "false"}">
            ${isMuted ? (state.language === "en" ? "Activate" : "Activar") : (state.language === "en" ? "Mute" : "Mutear")}
          </button>
        </div>
      </div>
    `;
  }).join("");

  alphaTabTracksContainer.querySelectorAll("[data-track-view]").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.trackView;
      const nextVisibleTrackIndex = value === "all" ? null : Number(value);
      const tracksToRender = nextVisibleTrackIndex == null ? state.alphaTabTracks : [state.alphaTabTracks[nextVisibleTrackIndex]];
      if (!tracksToRender.length || !state.alphaTabApi) return;
      try {
        state.alphaTabVisibleTrackIndex = nextVisibleTrackIndex;
        state.alphaTabApi.renderTracks(tracksToRender);
        alphaTabStatus.textContent = nextVisibleTrackIndex == null
          ? `${state.alphaTabLoadedName || (state.language === "en" ? "File" : "Archivo")}: ${state.language === "en" ? "showing all tracks." : "mostrando todas las pistas."}`
          : `${state.alphaTabLoadedName || (state.language === "en" ? "File" : "Archivo")}: ${state.language === "en" ? `showing track ${nextVisibleTrackIndex + 1}.` : `mostrando pista ${nextVisibleTrackIndex + 1}.`}`;
        renderAlphaTabTracks();
      } catch (error) {
        alphaTabStatus.textContent = error.message || "No se pudo cambiar la pista visible";
      }
    });
  });

  alphaTabTracksContainer.querySelectorAll("[data-track-mute]").forEach((button) => {
    button.addEventListener("click", () => {
      const trackIndex = Number(button.dataset.trackMute);
      const track = state.alphaTabTracks[trackIndex];
      if (!track || !state.alphaTabApi) return;
      const shouldMute = !Boolean(track?.playbackInfo?.isMute);
      try {
        state.alphaTabApi.changeTrackMute([track], shouldMute);
        if (track.playbackInfo) track.playbackInfo.isMute = shouldMute;
        alphaTabStatus.textContent = `${getTrackDisplayName(track) || `${state.language === "en" ? "Track" : "Pista"} ${trackIndex + 1}`}: ${shouldMute ? (state.language === "en" ? "muted" : "muteada") : (state.language === "en" ? "active" : "activa")}`;
        renderAlphaTabTracks();
      } catch (error) {
        alphaTabStatus.textContent = error.message || "No se pudo cambiar el mute de la pista";
      }
    });
  });
}

function refreshAlphaTabTracks(tracks = state.alphaTabTracks) {
  if (!state.alphaTabApi) {
    state.alphaTabTracks = [];
    updateAlphaTabButtons();
    renderAlphaTabTracks();
    return [];
  }
  state.alphaTabTracks = normalizeAlphaTabTracks(tracks);
  state.alphaTabVisibleTrackIndex = null;
  renderAlphaTabTracks();
  if (!state.alphaTabTracks.length) {
    alphaTabStatus.textContent = state.alphaTabLoadedName
      ? `No se detectaron pistas en ${state.alphaTabLoadedName}.`
      : "No se detectaron pistas.";
    updateAlphaTabButtons();
    return state.alphaTabTracks;
  }
  try {
    state.alphaTabApi.renderTracks(state.alphaTabTracks);
  } catch (error) {
    alphaTabStatus.textContent = error.message || "No se pudieron mostrar las pistas";
  }
  alphaTabStatus.textContent = `${state.alphaTabLoadedName || "Archivo"} cargado. ${state.alphaTabTracks.length} pista${state.alphaTabTracks.length === 1 ? "" : "s"}.`;
  updateAlphaTabButtons();
  return state.alphaTabTracks;
}

function destroyAlphaTabApi() {
  if (!state.alphaTabApi) return;
  try {
    state.alphaTabApi.stop?.();
  } catch {}
  try {
    state.alphaTabApi.destroyAll?.();
  } catch {}
  state.alphaTabApi = null;
  state.alphaTabReady = false;
  state.alphaTabTracks = [];
  state.alphaTabVisibleTrackIndex = null;
  updateAlphaTabButtons();
}

function clearAlphaTabObjectUrl() {
  if (state.alphaTabObjectUrl) {
    URL.revokeObjectURL(state.alphaTabObjectUrl);
    state.alphaTabObjectUrl = null;
  }
}

function getAlphaTabLibrary() {
  return window.alphaTab || null;
}

function ensureAlphaTabLibrary() {
  const existingLibrary = getAlphaTabLibrary();
  if (existingLibrary?.AlphaTabApi) return Promise.resolve(existingLibrary);
  if (state.alphaTabScriptPromise) return state.alphaTabScriptPromise;

  state.alphaTabScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.defer = true;
    script.src = ALPHATAB_SCRIPT_URL;
    script.onload = () => resolve(getAlphaTabLibrary());
    script.onerror = () => {
      state.alphaTabScriptPromise = null;
      reject(new Error("No se pudo cargar AlphaTab"));
    };
    document.head.appendChild(script);
  });

  return state.alphaTabScriptPromise;
}

async function loadAlphaTabFile(file) {
  const alphaTabLibrary = await ensureAlphaTabLibrary();
  if (!alphaTabLibrary?.AlphaTabApi) {
    alphaTabStatus.textContent = "AlphaTab no esta cargado en este navegador.";
    return;
  }

  destroyAlphaTabApi();
  clearAlphaTabObjectUrl();
  state.alphaTabLoadedName = file.name;
  const isAlphaTex = /\.tex$/i.test(file.name);
  const objectUrl = isAlphaTex ? null : URL.createObjectURL(file);
  state.alphaTabObjectUrl = objectUrl;
  alphaTabStatus.textContent = `Cargando ${file.name}...`;
  alphaTabViewer.innerHTML = "";

  const api = new alphaTabLibrary.AlphaTabApi(alphaTabViewer, {
    core: {
      scriptFile: ALPHATAB_SCRIPT_URL,
      fontDirectory: ALPHATAB_FONT_URL,
      engine: "svg",
      tex: isAlphaTex,
      useWorkers: true,
      includeNoteBounds: true,
      ...(objectUrl ? { file: objectUrl } : {})
    },
    player: {
      enablePlayer: true,
      playerMode: 1,
      outputMode: 0,
      soundFont: ALPHATAB_SOUNDFONT_URL,
      scrollElement: alphaTabViewer,
      scrollMode: alphaTabLibrary.ScrollMode?.Smooth ?? 3,
      scrollOffsetY: 32,
      scrollSpeed: 220,
      nativeBrowserSmoothScroll: false,
      enableCursor: true,
      enableAnimatedBeatCursor: true,
      enableElementHighlighting: true
    }
  });

  state.alphaTabApi = api;
  state.alphaTabVisibleTrackIndex = null;
  updateAlphaTabButtons();

  onAlphaTabEvent(api.renderStartedAll || api.renderStarted, () => {
    alphaTabStatus.textContent = `Renderizando ${file.name}...`;
  });
  onAlphaTabEvent(api.renderFinishedAll || api.renderFinished, () => {
    alphaTabStatus.textContent = `Listo: ${file.name}`;
  });
  onAlphaTabEvent(api.postRenderFinishedAll || api.postRenderFinished, () => {
    alphaTabStatus.textContent = `Listo para practicar: ${file.name}`;
    if (state.alphaTabTracks.length <= 1) {
      refreshAlphaTabTracks(getAlphaTabApiTracks(api));
    }
  });
  const handleScoreLoaded = (...args) => {
    alphaTabStatus.textContent = `Cargado: ${file.name}`;
    refreshAlphaTabTracks(extractAlphaTabTracks(...args, api?.score, api));
  };
  onAlphaTabEvent(api.scoreLoadedAll, handleScoreLoaded);
  onAlphaTabEvent(api.scoreLoaded, handleScoreLoaded);
  onAlphaTabEvent(api.errorAll || api.error, (error) => {
    alphaTabStatus.textContent = `Error cargando ${file.name}: ${error?.message || error || "desconocido"}`;
  });

  if (isAlphaTex) {
    const tex = await file.text();
    api.texAll(tex);
  }

  refreshAlphaTabTracks(getAlphaTabApiTracks(api));
}

async function loadGpLibraryFile(relativePath, source = "local") {
  const fileInfo = state.gpLibraryFiles.find((file) => file.path === relativePath);
  const fileName = fileInfo?.name || relativePath.split("/").pop() || "archivo.gp";
  alphaTabStatus.textContent = `Cargando ${fileName}...`;
  const response = await fetch(`/api/gp-file?source=${encodeURIComponent(source)}&path=${encodeURIComponent(relativePath)}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("No se pudo cargar el archivo de la biblioteca");
  }
  const blob = await response.blob();
  const file = typeof File === "function"
    ? new File([blob], fileName, { type: blob.type || "application/octet-stream" })
    : Object.assign(blob, { name: fileName });
  await loadAlphaTabFile(file);
}

async function playSongMidi(mode) {
  if (state.isMidiPlaying && state.midiMode === mode) {
    stopSongMidi();
    return;
  }
  const lesson = lessons[state.currentLesson];
  const tempo = getPracticeTempo();
  const timing = getSongTiming(lesson.song);
  const baseEvents = mode === "full" ? parseSongTab(getFullMidiTab(lesson), tempo, timing) : [];
  const events = mode === "full"
    ? buildFullSongEvents(baseEvents, tempo, timing)
    : buildExerciseBassEvents(lesson);
  if (!events.length) {
    alphaTabStatus.textContent = "No hay notas disponibles para reproducir.";
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    authMessage.textContent = "Este navegador no soporta audio MIDI Web.";
    return;
  }
  stopSongMidi();
  state.audioContext ||= new AudioContextClass();
  if (state.audioContext.state === "suspended") await state.audioContext.resume();
  state.isMidiPlaying = true;
  state.midiMode = mode;
  if (mode === "full") playSongMidiButton.textContent = state.language === "en" ? "Loading sound..." : "Cargando sonido...";
  else playBassMidiButton.textContent = state.language === "en" ? "Loading sound..." : "Cargando sonido...";

  const soundFontPromise = prepareSoundFonts(state.audioContext, events, mode).catch(() => {
    state.soundFontAvailable = false;
  });
  await withTimeout(soundFontPromise, mode === "bass" ? 1400 : 900);
  if (!state.isMidiPlaying || state.midiMode !== mode) return;
  if (mode === "full") playSongMidiButton.textContent = state.language === "en" ? "Stop song" : "Detener cancion";
  else playBassMidiButton.textContent = state.language === "en" ? "Stop exercise" : "Detener ejercicio";

  const startTime = state.audioContext.currentTime + 0.06;
  const output = ensureMidiMaster(state.audioContext);
  events.forEach((event) => playMidiEvent(state.audioContext, event, startTime, output));
  const totalMs = Math.ceil((events.at(-1).time + events.at(-1).duration + 0.2) * 1000);
  state.midiStopTimer = window.setTimeout(stopSongMidi, totalMs);
  if (mode === "bass") startLessonCursorTracking(startTime);
}

const authBadge = $("#auth-badge");
const authMessage = $("#auth-message");
const languageSelect = $("#language-select");
const demoSessionBox = $("#demo-session-box");
const demoUserSelect = $("#demo-user-select");
const demoEnterButton = $("#demo-enter-button");
const demoStudentName = $("#demo-student-name");
const demoCreateStudentButton = $("#demo-create-student-button");
const demoSelectLabel = $("#demo-select-label");
const demoCreateLabel = $("#demo-create-label");
const authName = $("#auth-name");
const authEmail = $("#auth-email");
const authPassword = $("#auth-password");
const signInButton = $("#sign-in-button");
const signUpButton = $("#sign-up-button");
const signOutButton = $("#sign-out-button");
const currentUserName = $("#current-user-name");
const currentUserRole = $("#current-user-role");
const currentStudentCount = $("#current-student-count");
const lessonButtons = $("#lesson-buttons");
const theoryButtons = $("#theory-buttons");
const theoryProgramLabel = $("#theory-program-label");
const theoryProgramCount = $("#theory-program-count");
const lessonTitle = $("#lesson-title");
const lessonGoal = $("#lesson-goal");
const lessonContent = $("#lesson-content");
const theoryHeading = $("#theory-heading");
const theoryTitle = $("#theory-title");
const theoryIntro = $("#theory-intro");
const theoryGoal = $("#theory-goal");
const theoryConceptsLabel = $("#theory-concepts-label");
const theoryConcepts = $("#theory-concepts");
const theoryApplyLabel = $("#theory-apply-label");
const theoryApply = $("#theory-apply");
const theoryEarLabel = $("#theory-ear-label");
const theoryEar = $("#theory-ear");
const theoryAssignmentLabel = $("#theory-assignment-label");
const theoryAssignment = $("#theory-assignment");
const lessonDevelopmentSummary = $("#lesson-development-summary");
const lessonDevelopmentSteps = $("#lesson-development-steps");
const lessonDevelopmentMistakes = $("#lesson-development-mistakes");
const lessonDevelopmentCriteria = $("#lesson-development-criteria");
const lessonExercise = $("#lesson-exercise");
const lessonDelivery = $("#lesson-delivery");
const lessonTab = $("#lesson-tab");
const lessonStaff = $("#lesson-staff");
const exerciseVariantLabel = $("#exercise-variant-label");
const lessonSongTitle = $("#lesson-song-title");
const lessonSongStyle = $("#lesson-song-style");
const lessonSongTab = $("#lesson-song-tab");
const playBassMidiButton = $("#play-bass-midi");
const playSongMidiButton = $("#play-song-midi");
const metronomeButton = $("#metronome-button");
const practiceTempoInput = $("#practice-tempo");
const downloadSongMidiButton = $("#download-song-midi");
const lessonRhythm = $("#lesson-rhythm");
const lessonFingering = $("#lesson-fingering");
const copyTabButton = $("#copy-tab-button");
const variantExerciseButton = $("#variant-exercise-button");
const resetVariantButton = $("#reset-variant-button");
const lessonStatus = $("#lesson-status");
const progressBar = $("#progress-bar");
const progressLabel = $("#progress-label");
const scoreGrid = $("#score-grid");
const feedbackBox = $("#feedback-box");
const analysisDetail = $("#analysis-detail");
const aiReadiness = $("#ai-readiness");
const sendTeacher = $("#send-teacher");
const recordToggle = $("#record-toggle");
const recordingState = $("#recording-state");
const analyzeButton = $("#analyze-button");
const clearRecordingButton = $("#clear-recording");
const audioPlayback = $("#audio-playback");
const audioFileInput = $("#audio-file-input");
const micMeterFill = $("#mic-meter-fill");
const micMeterLabel = $("#mic-meter-label");
const takeMeta = $("#take-meta");
const audioMarkers = $("#audio-markers");
const audioMarkerRail = $("#audio-marker-rail");
const audioMarkerList = $("#audio-marker-list");
const alphaTabStatus = $("#alphatab-status");
const alphaTabFileInput = $("#alphatab-file-input");
const alphaTabPlayButton = $("#alphatab-play");
const alphaTabStopButton = $("#alphatab-stop");
const alphaTabViewer = $("#alphatab-viewer");
const alphaTabRepertoireContainer = $("#alphatab-repertoire");
const alphaTabTrackHint = $("#alphatab-track-hint");
const alphaTabTracksContainer = $("#alphatab-tracks");
const gpLibraryStatus = $("#gp-library-status");
const gpLibraryList = $("#gp-library-list");
const submissionList = $("#submission-list");
const submissionCount = $("#submission-count");
const submissionTitle = $("#submission-title");
const submissionDetail = $("#submission-detail");
const assignedCount = $("#assigned-count");
const createStudentName = $("#create-student-name");
const createStudentEmail = $("#create-student-email");
const createStudentPassword = $("#create-student-password");
const createStudentButton = $("#create-student-button");
const studentAssignSelect = $("#student-assign-select");
const assignStudentButton = $("#assign-student-button");
const assignedStudents = $("#assigned-students");

async function signOut() {
  if (state.config?.demoMode) {
    setStoredDemoUserId("");
  }
  saveStoredSession(null);
  state.activeUser = null;
  state.approved = [];
  state.submissions = [];
  state.teacherSubmissions = [];
  state.assignedStudents = [];
  state.availableStudents = [];
  renderAuthUi();
  renderSessionMeta();
  renderLesson();
  renderAssignments();
  renderSubmissions();
  resetFeedbackPanel();
}

function renderLessonButtons() {
  const isStudent = state.activeUser?.role === "student";
  if (theoryProgramLabel) {
    theoryProgramLabel.textContent = state.language === "en" ? "Parallel music theory" : "Teoría musical";
  }
  if (theoryProgramCount) {
    theoryProgramCount.textContent = state.language === "en" ? "22 parallel lessons" : "22 clases paralelas";
  }
  lessonButtons.innerHTML = lessons.map((lesson, index) => {
    const localized = lessonText(lesson, index);
    const active = index === state.currentLesson ? " is-active" : "";
    const approved = state.approved.includes(index) ? " is-approved" : "";
    const label = isStudent ? (state.approved.includes(index) ? uiText("approved") : uiText("practicing")) : uiText("available");
    return `
      <button class="lesson-button${active}${approved}" type="button" data-lesson="${index}" data-kind="instrument">
        <strong>${index + 1}. ${escapeHtml(localized.title.replace(/^(Clase|Lesson) \d+:\s*/, ""))}</strong>
        <span>${label}</span>
      </button>
    `;
  }).join("");
}

function renderTheoryButtons() {
  if (!theoryButtons) return;
  theoryButtons.innerHTML = theoryLessons.map((lesson, index) => {
    const theory = getTheoryLesson(index, state.language);
    const active = index === state.currentLesson ? " is-active" : "";
    return `
      <button class="lesson-button${active}" type="button" data-lesson="${index}" data-kind="theory">
        <strong>${index + 1}. ${escapeHtml(theory.title.replace(/^(Teor[ií]a|Theory)\s+\d+:\s*/, ""))}</strong>
        <span>${state.language === "en" ? "Theory track" : "Teoría musical"}</span>
      </button>
    `;
  }).join("");
}

function renderTheoryLesson() {
  const theory = getTheoryLesson(state.currentLesson, state.language);
  if (!theory) return;
  const labels = state.language === "en"
    ? {
        heading: "Parallel Music Theory",
        concepts: "Concepts",
        apply: "Bass application",
        ear: "Ear and rhythm",
        assignment: "Mini assignment"
      }
    : {
        heading: "Teoría musical paralela",
        concepts: "Conceptos",
        apply: "Aplicación al bajo",
        ear: "Oído y ritmo",
        assignment: "Mini tarea"
      };
  if (theoryHeading) theoryHeading.textContent = labels.heading;
  if (theoryTitle) theoryTitle.textContent = theory.title;
  if (theoryIntro) {
    const intro = theory.intro || "";
    theoryIntro.textContent = intro;
    theoryIntro.hidden = !intro;
  }
  if (theoryGoal) theoryGoal.textContent = theory.goal;
  if (theoryConceptsLabel) theoryConceptsLabel.textContent = labels.concepts;
  if (theoryConcepts) theoryConcepts.innerHTML = theory.concepts.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  if (theoryApplyLabel) theoryApplyLabel.textContent = labels.apply;
  if (theoryApply) theoryApply.textContent = theory.apply;
  if (theoryEarLabel) theoryEarLabel.textContent = labels.ear;
  if (theoryEar) theoryEar.textContent = theory.earTraining;
  if (theoryAssignmentLabel) theoryAssignmentLabel.textContent = labels.assignment;
  if (theoryAssignment) theoryAssignment.textContent = theory.assignment;
}

function renderProgress() {
  progressLabel.textContent = uiText("approvedProgress", { approved: state.approved.length, total: lessons.length });
  progressBar.style.width = `${(state.approved.length / lessons.length) * 100}%`;
}

const renderFeedback = (scores, feedback, analysis) =>
  renderFeedbackModule(scores, feedback, analysis, getActiveLessonTab);

function stopSongMidi() {
  state.midiTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
  state.midiTimeouts = [];
  if (state.midiStopTimer) window.clearTimeout(state.midiStopTimer);
  state.midiStopTimer = null;
  stopLessonCursorTracking();
  state.midiNodes.forEach((node) => {
    try {
      node.stop(0);
    } catch {
      try { node.disconnect(); } catch {}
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

function startLessonCursorTracking(audioStartTime) {
  const api = state.lessonAlphaTabApi;
  const audioContext = state.audioContext;
  if (!api || !audioContext) return;

  const lesson = lessons[state.currentLesson];
  const tempo = getPracticeTempo();
  const beatSeconds = 60 / tempo;
  const timing = { countInBeats: 4, beatsPerBar: 4, subdivisionsPerBeat: 4 };
  const activeTab = getActiveLessonTab(lesson);
  const baseEvents = parseSongTab(activeTab, tempo, timing);
  const loopSeconds = loopDurationForTab(activeTab, tempo, timing, baseEvents);
  if (!loopSeconds || loopSeconds <= 0) return;
  const loopMs = loopSeconds * 1000;
  const countInSeconds = timing.countInBeats * beatSeconds;

  stopLessonCursorTracking();
  try { api.timePosition = 0; } catch {}

  const step = () => {
    if (!state.isMidiPlaying || state.midiMode !== "bass") {
      state.lessonCursorRaf = null;
      return;
    }
    const ctx = state.audioContext;
    if (!ctx || ctx.state === "closed") {
      state.lessonCursorRaf = null;
      return;
    }
    const elapsed = ctx.currentTime - audioStartTime - countInSeconds;
    if (elapsed >= 0) {
      const positionMs = (elapsed * 1000) % loopMs;
      try { api.timePosition = positionMs; } catch {}
    }
    state.lessonCursorRaf = window.requestAnimationFrame(step);
  };
  state.lessonCursorRaf = window.requestAnimationFrame(step);
}

function stopLessonCursorTracking() {
  if (state.lessonCursorRaf) {
    window.cancelAnimationFrame(state.lessonCursorRaf);
    state.lessonCursorRaf = null;
  }
  const api = state.lessonAlphaTabApi;
  if (api) {
    try { api.timePosition = 0; } catch {}
  }
}

function stopMetronome() {
  if (state.metronomeInterval) window.clearInterval(state.metronomeInterval);
  state.metronomeInterval = null;
  state.metronomeTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
  state.metronomeTimeouts = [];
  if (state.metronomeContext && state.metronomeContext.state !== "closed") {
    state.metronomeContext.close().catch(() => {});
  }
  state.metronomeContext = null;
  state.isMetronomePlaying = false;
  if (metronomeButton) metronomeButton.textContent = `${uiText("metronome")} ${getPracticeTempo()} BPM`;
}

async function playMetronome() {
  if (state.isMetronomePlaying) {
    stopMetronome();
    return;
  }
  const tempo = getPracticeTempo();
  const beatSeconds = 60 / tempo;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    authMessage.textContent = uiText("metronomeUnsupported");
    return;
  }
  stopMetronome();
  state.metronomeContext = new AudioContextClass();
  if (state.metronomeContext.state === "suspended") await state.metronomeContext.resume();
  state.isMetronomePlaying = true;
  if (metronomeButton) metronomeButton.textContent = `${uiText("stop")} ${uiText("metronome").toLowerCase()} (${tempo} BPM)`;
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

function trackMidiNode(node) {
  state.midiNodes.push(node);
  node.addEventListener("ended", () => {
    state.midiNodes = state.midiNodes.filter((item) => item !== node);
  }, { once: true });
  return node;
}

function ensureMidiMaster(audioContext) {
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

function withTimeout(promise, timeoutMs) {
  return Promise.race([
    promise,
    new Promise((resolve) => window.setTimeout(resolve, timeoutMs))
  ]);
}

function dataUriToArrayBuffer(source) {
  const base64 = source.split(",")[1] || "";
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes.buffer;
}

function loadSoundFontScript(instrument) {
  if (state.soundFontScripts.has(instrument)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    window.MIDI ||= {};
    window.MIDI.Soundfont ||= {};
    const script = document.createElement("script");
    script.src = `${SOUNDFONT_BASE_URL}${instrument}-mp3.js`;
    script.async = true;
    script.onload = () => { state.soundFontScripts.add(instrument); resolve(); };
    script.onerror = () => reject(new Error(`No se pudo cargar SoundFont: ${instrument}`));
    document.head.appendChild(script);
  });
}

async function loadSoundFontBuffer(audioContext, instrument, midi) {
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

async function prepareSoundFonts(audioContext, events, mode) {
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
  return loaded;
}

function hasSoundFontSample(instrument, midi) {
  return state.soundFontBuffers.has(`${instrument}:${midiToSoundFontNote(midi)}`);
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

function getBassBuffer(audioContext, midi, duration) {
  const key = `${Math.round(midi)}:${audioContext.sampleRate}:${duration.toFixed(2)}`;
  if (!state.bassBuffers.has(key)) {
    state.bassBuffers.set(key, createBassStringBuffer(audioContext, midi, duration));
  }
  return state.bassBuffers.get(key);
}

function ensureMidiSamples(audioContext) {
  if (state.midiSamples) return state.midiSamples;
  const samples = {
    chord: createSampleBuffer(audioContext, 2.6, (time) => {
      const attack = Math.min(1, time / 0.08);
      const decay = Math.exp(-time * 0.75);
      return (Math.sin(Math.PI * 2 * 220 * time) * 0.3 + Math.sin(Math.PI * 2 * 330 * time) * 0.2 + Math.sin(Math.PI * 2 * 440 * time) * 0.12) * attack * decay * 0.35;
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
    click: createSampleBuffer(audioContext, 0.08, (time) => Math.sin(Math.PI * 2 * 1600 * time) * Math.exp(-time * 48) * 0.45)
  };
  state.midiSamples = samples;
  return samples;
}

function playSample(audioContext, buffer, start, duration, playbackRate, gainValue, output, options = {}) {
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

function playSoundFontSample(audioContext, instrument, midi, start, duration, gainValue, output, options = {}) {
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

function createSoftClipCurve(amount = 1) {
  const samples = 1024;
  const curve = new Float32Array(samples);
  for (let index = 0; index < samples; index += 1) {
    const input = (index / (samples - 1)) * 2 - 1;
    curve[index] = Math.tanh(input * amount);
  }
  return curve;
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
  if (hasSoundFontSample(SOUNDFONT_INSTRUMENTS.chord, event.midi) && playSoundFontSample(audioContext, SOUNDFONT_INSTRUMENTS.chord, event.midi, noteStart, Math.max(0.25, event.duration * 0.92), 0.38, output, { attack: 0.018, filterFrequency: 4200, sustain: 0.72 })) return;
  const samples = ensureMidiSamples(audioContext);
  const playbackRate = midiToFrequency(event.midi) / 220;
  playSample(audioContext, samples.chord, noteStart, Math.max(0.25, event.duration * 0.92), playbackRate, 0.42, output);
}

function playBass(audioContext, event, startTime, output) {
  const noteStart = startTime + event.time;
  const noteDuration = Math.max(0.18, event.duration * 0.96);
  if (hasSoundFontSample(SOUNDFONT_INSTRUMENTS.bass, event.midi) && playSoundFontSample(audioContext, SOUNDFONT_INSTRUMENTS.bass, event.midi, noteStart, noteDuration, 0.92, output, { attack: 0.004, filterFrequency: 3200, filterQ: 0.6, sustain: 0.82 })) return;
  const bassBuffer = getBassBuffer(audioContext, event.midi, Math.min(2.4, noteDuration + 0.34));
  const source = trackMidiNode(audioContext.createBufferSource());
  const amp = audioContext.createGain();
  const inputTrim = audioContext.createGain();
  const preamp = audioContext.createWaveShaper();
  const lowCut = audioContext.createBiquadFilter();
  const tone = audioContext.createBiquadFilter();
  const sub = trackMidiNode(audioContext.createOscillator());
  const subGain = audioContext.createGain();
  const subEnd = noteStart + noteDuration;
  source.buffer = bassBuffer;
  inputTrim.gain.setValueAtTime(0.86, noteStart);
  preamp.curve = createSoftClipCurve(1.35);
  preamp.oversample = "2x";
  lowCut.type = "highpass";
  lowCut.frequency.setValueAtTime(35, noteStart);
  tone.type = "lowpass";
  tone.frequency.setValueAtTime(2200, noteStart);
  amp.gain.setValueAtTime(0.0001, noteStart);
  amp.gain.exponentialRampToValueAtTime(0.95, noteStart + 0.012);
  amp.gain.setValueAtTime(0.74, Math.max(noteStart + 0.04, subEnd - 0.1));
  amp.gain.exponentialRampToValueAtTime(0.0001, subEnd);
  source.connect(inputTrim);
  inputTrim.connect(preamp);
  preamp.connect(lowCut);
  lowCut.connect(tone);
  tone.connect(amp);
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

function playMidiEvent(audioContext, event, startTime, output) {
  if (event.click) playClick(audioContext, event, startTime, output);
  else if (event.drum) playDrum(audioContext, event, startTime, output);
  else if (event.chord) playChord(audioContext, event, startTime, output);
  else playBass(audioContext, event, startTime, output);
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

function buildMidiFile(events, tempo = 80) {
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

function renderLesson() {
  stopMetronome();
  stopSongMidi();
  stopTuner(state, () => state.language);
  const lesson = lessons[state.currentLesson];
  const localizedLesson = lessonText(lesson);
  state.practiceTempo = lesson.tempo || 80;
  const podcastScript = buildLessonPodcastScript(localizedLesson, state.currentLesson, state.language);
  const song = localizeSong(lesson.song, state.language) || { title: state.language === "en" ? "Practice songs" : "Canciones de practica", style: state.language === "en" ? "Extra repertoire: choose one and load your GP/MusicXML file in AlphaTab. Correction is based on the technical assignment." : "Repertorio extra: elegí una y cargá tu archivo GP/MusicXML en AlphaTab. La corrección se hace sobre la entrega técnica.", songs: [], tab: "" };
  const activeLessonTab = getActiveLessonTab(lesson);
  const activeVariantLabel = getActiveVariantLabel();
  lessonTitle.textContent = localizedLesson.title;
  lessonGoal.textContent = localizedLesson.goal;
  lessonExercise.textContent = localizedLesson.exercise;
  lessonDelivery.textContent = localizedLesson.delivery;
  lessonTab.textContent = activeLessonTab;
  renderLessonAlphaTabExercise(state, activeLessonTab, getPracticeTempo(), state.language, localizedLesson.title);
  if (exerciseVariantLabel) {
    exerciseVariantLabel.hidden = !activeVariantLabel;
    exerciseVariantLabel.textContent = activeVariantLabel
      ? uiText("variantPracticeNote", { label: activeVariantLabel })
      : "";
  }
  if (resetVariantButton) resetVariantButton.hidden = !activeVariantLabel;
  if (practiceTempoInput) practiceTempoInput.value = String(getPracticeTempo());
  renderBassClefStaff(activeLessonTab, getPracticeTempo());
  lessonSongTitle.textContent = song.songs?.length ? song.title : uiText("practiceSong", { title: song.title });
  lessonSongStyle.textContent = song.style;
  lessonSongTab.textContent = formatPracticeSongs(song);
  const generatedSongTabAvailable = hasGeneratedSongTab(song);
  const fullMidiAvailable = Boolean(getFullMidiTab(lesson)?.trim());
  if (playBassMidiButton) playBassMidiButton.disabled = !activeLessonTab?.trim();
  if (playSongMidiButton) {
    playSongMidiButton.disabled = !fullMidiAvailable;
    playSongMidiButton.title = generatedSongTabAvailable
      ? (state.language === "en" ? "Play the full song tablature" : "Reproducir la tablatura de cancion completa")
      : (state.language === "en" ? "Generate a full band using the active exercise" : "Genera una banda completa usando el ejercicio activo");
  }
  if (downloadSongMidiButton) downloadSongMidiButton.disabled = !fullMidiAvailable;
  lessonDevelopmentSummary.innerHTML = podcastScript
    .split(/\n\n+/)
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("");
  lessonDevelopmentSteps.innerHTML = localizedLesson.development.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("");
  lessonDevelopmentMistakes.innerHTML = localizedLesson.development.mistakes.map((mistake) => `<li>${escapeHtml(mistake)}</li>`).join("");
  lessonDevelopmentCriteria.innerHTML = localizedLesson.development.criteria.map((criterion) => `<li>${escapeHtml(criterion)}</li>`).join("");
  lessonRhythm.textContent = localizedLesson.rhythmGuide;
  lessonFingering.textContent = localizedLesson.fingering;
  if (metronomeButton) metronomeButton.textContent = `${uiText("metronome")} ${getPracticeTempo()} BPM`;
  copyTabButton.textContent = uiText("copyTab");
  lessonStatus.textContent = state.activeUser?.role === "student" && state.approved.includes(state.currentLesson) ? uiText("approved") : uiText("practicing");
  lessonContent.innerHTML = localizedLesson.content.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  renderTheoryLesson();
  renderLessonButtons();
  renderTheoryButtons();
  renderProgress();
}

function renderLanguage() {
  if (languageSelect) languageSelect.value = state.language;
  translateStaticDom(state.language);
}

function rerenderForLanguageChange() {
  renderLanguage();
  renderAuthUi();
  renderDemoUsers();
  renderSessionMeta();
  renderLesson();
  renderAssignments();
  renderSubmissions();
  renderAlphaTabRepertoire();
  renderAlphaTabTracks();
  // translateStaticDom wipes dynamic content in shared text slots; restore it here.
  if (state.audioBlob) {
    updateTakeMeta();
    if (!state.lastFeedback) aiReadiness.textContent = uiText("readyToAnalyze");
  }
  if (state.lastFeedback) {
    const { scores, feedback, analysis } = state.lastFeedback;
    if (scores && feedback) renderFeedback(scores, feedback, analysis);
  }
  if (recordToggle && state.mediaRecorder?.state === "recording") {
    recordToggle.textContent = uiText("stopRecording");
  }
  if (metronomeButton && state.isMetronomePlaying) {
    metronomeButton.textContent = `${uiText("stop")} ${uiText("metronome").toLowerCase()} (${getPracticeTempo()} BPM)`;
  } else if (metronomeButton) {
    metronomeButton.textContent = `${uiText("metronome")} ${getPracticeTempo()} BPM`;
  }
  if (alphaTabFullscreenButton) {
    const isFs = document.fullscreenElement === alphaTabViewer;
    alphaTabFullscreenButton.textContent = isFs ? uiText("fullscreenExit") : uiText("fullscreenEnter");
  }
}

async function persistProgress() {
  if (state.activeUser?.role !== "student") return;
  await fetchJson("/api/progress", {
    method: "POST",
    headers: { ...authHeaders(), "content-type": "application/json" },
    body: JSON.stringify({ approved: state.approved, currentLesson: state.currentLesson })
  });
}

async function loadBootstrap() {
  try {
    const demoUserId = usesLocalSessionPicker() ? getStoredDemoUserId() : "";
    const query = demoUserId ? `?userId=${encodeURIComponent(demoUserId)}` : "";
    const data = await fetchJson(`/api/bootstrap${query}`, {
      headers: authHeaders()
    });
    state.users = data.users || [];
    if (usesLocalSessionPicker()) {
      const selectedUserExists = demoUserId && state.users.some((user) => user.id === demoUserId);
      const defaultStudent = state.users.find((user) => user.role === "student");
      if (!selectedUserExists && defaultStudent && defaultStudent.id !== demoUserId) {
        setStoredDemoUserId(defaultStudent.id);
        await loadBootstrap();
        return;
      }
    }
    state.activeUser = data.activeUser;
    state.studentCount = data.studentCount;
    if (state.activeUser?.role === "student" && data.studentState) {
      state.approved = data.studentState.progress.approved || [];
      state.currentLesson = data.studentState.progress.currentLesson || 0;
      state.submissions = data.studentState.submissions || [];
    } else {
      state.approved = [];
      state.currentLesson = 0;
      state.submissions = [];
    }
    state.teacherSubmissions = data.teacherState?.submissions || [];
    state.assignedStudents = data.teacherState?.assignedStudents || [];
    state.availableStudents = data.teacherState?.availableStudents || [];
    authMessage.textContent = state.activeUser
      ? state.activeUser.role === "student"
        ? uiText("demoStartHint")
        : `${uiText("teacher")}: ${state.activeUser.name}`
      : usesLocalSessionPicker()
        ? uiText("demoActive")
        : uiText("authInitial");
  } catch (error) {
    state.activeUser = null;
    state.approved = [];
    state.submissions = [];
    state.teacherSubmissions = [];
    state.assignedStudents = [];
    state.availableStudents = [];
    if (state.session?.access_token) saveStoredSession(null);
    authMessage.textContent = error.message;
  }
  renderAuthUi();
  renderDemoUsers();
  renderSessionMeta();
  renderLesson();
  renderAssignments();
  renderSubmissions();
}

async function createDemoStudentAndEnter() {
  if (!usesLocalSessionPicker()) return;
  const name = demoStudentName.value.trim();
  if (!name) throw new Error("Escribi el nombre del alumno.");
  const data = await fetchJson("/api/users", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, role: "student" })
  });
  demoStudentName.value = "";
  setStoredDemoUserId(data.user.id);
  await loadBootstrap();
}

async function analyzeWithBackend() {
  if (!state.audioBlob || state.activeUser?.role !== "student") return;
  aiReadiness.textContent = "Analizando";
  analyzeButton.disabled = true;
  feedbackBox.textContent = `Procesando ${state.audioTakeId || "toma actual"} con ffmpeg, aubio y feedback pedagogico...`;
  try {
    const query = new URLSearchParams({
      lesson: String(state.currentLesson),
      takeId: state.audioTakeId || newTakeId(),
      cacheBust: String(Date.now())
    });
    const response = await fetch(`/api/analyze?${query.toString()}`, {
      method: "POST",
      headers: {
        ...authHeaders({
          "content-type": state.audioBlob.type || "audio/webm",
          "x-take-id": state.audioTakeId || ""
        })
      },
      body: state.audioBlob
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "No se pudo analizar el audio");
    state.lastFeedback = {
      lessonIndex: state.currentLesson,
      lessonTitle: lessons[state.currentLesson].title,
      scores: result.scores,
      feedback: result.feedback,
      analysis: result.analysis,
      audioPath: result.audioPath || null,
      createdAt: new Date().toLocaleString("es-AR")
    };
    renderFeedback(result.scores, result.feedback, result.analysis);
  } catch (error) {
    feedbackBox.textContent = `No se pudo analizar con backend: ${error.message}.`;
    aiReadiness.textContent = "Error";
  } finally {
    analyzeButton.disabled = false;
  }
}

function generateScores(hasAudio) {
  const base = hasAudio ? 68 : 58;
  const lessonBoost = Math.min(state.currentLesson * 2, 14);
  const jitter = () => Math.floor(Math.random() * 24);
  return {
    Tiempo: Math.min(98, base + lessonBoost + jitter()),
    Notas: Math.min(98, base + 6 + jitter()),
    Limpieza: Math.min(96, base - 5 + jitter()),
    Consistencia: Math.min(97, base + jitter()),
    Groove: Math.min(95, base - 2 + lessonBoost + jitter())
  };
}

function buildFeedback(scores) {
  const lesson = lessons[state.currentLesson];
  const entries = Object.entries(scores).sort((a, b) => a[1] - b[1]);
  const weakest = entries[0][0].toLowerCase();
  const strongest = [...entries].sort((a, b) => b[1] - a[1])[0][0].toLowerCase();
  const average = Math.round(entries.reduce((sum, [, value]) => sum + value, 0) / entries.length);
  const stateLabel = average >= 85 ? "listo para avanzar" : average >= 72 ? "aprobable con refuerzo" : average >= 55 ? "repetir con foco" : "regrabar desde mas lento";
  const action = average >= 75 ? "Podes avanzar, pero deja una repeticion lenta como refuerzo antes de la proxima clase." : "Todavia conviene repetir esta entrega a menor velocidad antes de avanzar.";
  return {
    average,
    teacherEscalation: average < 55,
    text: `
      <strong>Estado:</strong> ${stateLabel}.<br>
      <strong>Lo mejor:</strong> ${strongest} fue lo mas solido de la toma demo.<br>
      <strong>Principal punto a corregir:</strong> ${weakest}.<br>
      <strong>Foco de esta clase:</strong> ${lesson.focus}.<br>
      <strong>Desarrollo:</strong> ${lesson.development.summary}.<br>
      <strong>Criterio de avance:</strong> ${lesson.development.criteria[0] || "Cumplir el ejercicio con estabilidad."}.<br>
      <strong>Correccion recomendada:</strong> practica el mismo ejercicio 10 BPM mas lento y graba otra toma sin detenerte.<br>
      <strong>Siguiente paso:</strong> ${action}
    `
  };
}

function analyzeDemo() {
  const scores = generateScores(false);
  const feedback = buildFeedback(scores);
  state.lastFeedback = {
    lessonIndex: state.currentLesson,
    lessonTitle: lessons[state.currentLesson].title,
    scores,
    feedback,
    analysis: {},
    createdAt: new Date().toLocaleString("es-AR")
  };
  renderFeedback(scores, feedback, state.lastFeedback.analysis);
}


function newTakeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function updateTakeMeta(extra = "") {
  const base = state.audioTakeLabel || uiText("takeNone");
  takeMeta.textContent = extra ? `${base} · ${extra}` : base;
}

function stopMicMeter() {
  if (state.micMeterFrame) cancelAnimationFrame(state.micMeterFrame);
  state.micMeterFrame = null;
  state.micSource?.disconnect();
  state.micSource = null;
  state.micAnalyser = null;
  state.micAudioContext?.close().catch(() => {});
  state.micAudioContext = null;
}

function resetMicMeter(label) {
  stopMicMeter();
  state.micPeakLevel = 0;
  if (micMeterFill) micMeterFill.style.width = "0%";
  if (micMeterLabel) micMeterLabel.textContent = label ?? uiText("micLevelNoSignal");
}

function startMicMeter(stream) {
  stopMicMeter();
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    if (micMeterLabel) micMeterLabel.textContent = uiText("micLevelNotSupported");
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
    if (micMeterFill) micMeterFill.style.width = `${level}%`;
    if (micMeterLabel) {
      micMeterLabel.textContent = level < 5
        ? uiText("micLevelLiveLow", { peak: state.micPeakLevel })
        : uiText("micLevelLive", { level, peak: state.micPeakLevel });
    }
    state.micMeterFrame = requestAnimationFrame(tick);
  };
  tick();
}

function clearCurrentRecording() {
  if (state.mediaRecorder?.state === "recording") stopRecording();
  if (audioPlayback.src?.startsWith("blob:")) URL.revokeObjectURL(audioPlayback.src);
  state.audioBlob = null;
  state.audioTakeId = "";
  state.audioTakeLabel = "";
  state.lastFeedback = null;
  state.chunks = [];
  audioPlayback.removeAttribute("src");
  audioPlayback.load();
  audioPlayback.classList.remove("has-audio");
  audioFileInput.value = "";
  analyzeButton.disabled = true;
  clearRecordingButton.disabled = true;
  sendTeacher.disabled = true;
  recordingState.textContent = state.activeUser?.role === "student" ? uiText("ready") : recordingState.textContent;
  aiReadiness.textContent = uiText("noSubmission");
  scoreGrid.innerHTML = "";
  feedbackBox.textContent = uiText("feedbackEmpty");
  analysisDetail.textContent = uiText("analysisEmpty");
  clearAudioMarkers();
  resetMicMeter();
  updateTakeMeta();
}

function playMetronomeTick(audioContext, startTime, accented) {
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

async function playCountIn(tempo, onComplete) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    onComplete();
    return;
  }
  const ctx = new AudioContextClass();
  const beatSeconds = 60 / tempo;
  const startTime = ctx.currentTime + 0.1;
  for (let i = 0; i < 4; i++) {
    const scheduledTime = startTime + (i * beatSeconds);
    playMetronomeTick(ctx, scheduledTime, i === 0);
    setTimeout(() => {
      recordingState.textContent = uiText("countingIn", { beat: i + 1 });
    }, (startTime + (i * beatSeconds) - ctx.currentTime) * 1000);
  }
  setTimeout(() => {
    ctx.close();
    onComplete();
  }, (startTime + (4 * beatSeconds) - ctx.currentTime) * 1000);
}

async function startRecording() {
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
      recordingState.textContent = uiText("emptyRecording");
      feedbackBox.textContent = uiText("audioCaptureFailed");
      resetMicMeter(uiText("micLevelEmpty"));
      return;
    }
    if (micMeterFill) micMeterFill.style.width = `${Math.min(100, peak)}%`;
    if (micMeterLabel) {
      micMeterLabel.textContent = peak < 5
        ? uiText("micLevelLowPeak", { peak })
        : uiText("micLevelPeak", { peak });
    }
    loadAudioBlob(blob, uiText("recordingReady"));
  };
  recordToggle.disabled = true;
  await playCountIn(tempo, () => {
    recordToggle.disabled = false;
    state.mediaRecorder.start();
    recordToggle.textContent = uiText("stopRecording");
    recordToggle.classList.add("active");
    recordingState.textContent = uiText("recordingActive");
  });
}

function stopRecording() {
  if (!state.mediaRecorder || state.mediaRecorder.state !== "recording") return;
  state.mediaRecorder.stop();
  recordToggle.textContent = uiText("record");
  recordToggle.classList.remove("active");
}

function loadAudioBlob(blob, label) {
  if (!blob) return;
  if (audioPlayback.src?.startsWith("blob:")) URL.revokeObjectURL(audioPlayback.src);
  state.audioBlob = blob;
  state.audioTakeId = newTakeId();
  const fileName = blob.name ? `${blob.name} · ` : "";
  state.audioTakeLabel = `${fileName}${uiText("takeLabel", { id: state.audioTakeId, size: formatBytes(blob.size), type: blob.type || "audio" })}`;
  updateTakeMeta(uiText("durationCalculating"));
  state.lastFeedback = null;
  audioPlayback.src = URL.createObjectURL(blob);
  audioPlayback.classList.add("has-audio");
  analyzeButton.disabled = false;
  clearRecordingButton.disabled = false;
  recordingState.textContent = label ?? uiText("audioReady");
  aiReadiness.textContent = uiText("readyToAnalyze");
  clearAudioMarkers();
}


async function sendToTeacher() {
  if (!state.lastFeedback || state.activeUser?.role !== "student") return;
  const data = await fetchJson("/api/submissions", {
    method: "POST",
    headers: { ...authHeaders(), "content-type": "application/json" },
    body: JSON.stringify({
      lessonIndex: state.lastFeedback.lessonIndex,
      lessonTitle: state.lastFeedback.lessonTitle,
      scores: state.lastFeedback.scores,
      feedback: state.lastFeedback.feedback,
      analysis: state.lastFeedback.analysis,
      audioPath: state.lastFeedback.audioPath
    })
  });
  state.submissions.unshift(data.submission);
  state.teacherSubmissions.unshift(data.submission);
  renderSubmissions();
  sendTeacher.textContent = "Enviado";
  setTimeout(() => {
    sendTeacher.textContent = "Enviar al profesor";
  }, 1200);
}

function renderSubmissions() {
  const visibleSubmissions = state.activeUser?.role === "teacher" ? state.teacherSubmissions : state.submissions;
  submissionCount.textContent = `${visibleSubmissions.length} entregas`;
  if (!visibleSubmissions.length) {
    submissionList.innerHTML = "";
    submissionTitle.textContent = "Sin entrega seleccionada";
    submissionDetail.className = "teacher-empty";
    submissionDetail.textContent = state.activeUser?.role === "teacher"
      ? "Las entregas de todos los alumnos apareceran aca."
      : "Todavia no enviaste ninguna entrega al profesor.";
    return;
  }
  state.currentSubmission = Math.min(state.currentSubmission, visibleSubmissions.length - 1);
  submissionList.innerHTML = visibleSubmissions.map((submission, index) => `
    <button class="submission-button${index === state.currentSubmission ? " is-active" : ""}" type="button" data-submission="${index}">
      <strong>${submission.studentName ? `${escapeHtml(submission.studentName)} · ` : ""}${escapeHtml(submission.lessonTitle)}</strong>
      <span>${escapeHtml(submission.createdAt)} · ${escapeHtml(submission.status)}</span>
    </button>
  `).join("");
  renderSubmissionDetail();
}

function renderAssignments() {
  const isTeacher = state.activeUser?.role === "teacher";
  assignedCount.textContent = `${state.assignedStudents.length} asignados`;
  createStudentButton.disabled = !isTeacher;
  createStudentName.disabled = !isTeacher;
  createStudentEmail.disabled = !isTeacher;
  createStudentPassword.disabled = !isTeacher;
  studentAssignSelect.disabled = !isTeacher;
  assignStudentButton.disabled = !isTeacher || !state.availableStudents.length;
  studentAssignSelect.innerHTML = `
    <option value="">Seleccionar alumno</option>
    ${state.availableStudents.map((student) => `<option value="${escapeHtml(student.id)}">${escapeHtml(student.name)}</option>`).join("")}
  `;
  assignedStudents.innerHTML = state.assignedStudents.length
    ? state.assignedStudents.map((student) => `<div class="assigned-student-chip">${escapeHtml(student.name)}</div>`).join("")
    : `<div class="assigned-student-chip">Todavia no tenes alumnos asignados.</div>`;
}

async function loadSubmissionAudio(submission) {
  const audioElement = $("#submission-audio-player");
  const audioStatus = $("#submission-audio-status");
  if (!audioElement || !audioStatus || !submission?.audioPath) return;
  const cachedUrl = state.submissionAudioUrls.get(submission.id);
  if (cachedUrl) {
    audioElement.src = cachedUrl;
    audioStatus.textContent = "Audio de la entrega listo.";
    return;
  }
  audioStatus.textContent = "Cargando audio de la entrega...";
  try {
    const response = await fetch(`/api/submissions/${encodeURIComponent(submission.id)}/audio`, {
      headers: authHeaders(),
      cache: "no-store"
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "No se pudo cargar el audio");
    }
    const blob = await response.blob();
    const audioUrl = URL.createObjectURL(blob);
    state.submissionAudioUrls.set(submission.id, audioUrl);
    audioElement.src = audioUrl;
    audioStatus.textContent = "Audio de la entrega listo.";
  } catch (error) {
    audioStatus.textContent = error.message;
  }
}

function renderSubmissionDetail() {
  const visibleSubmissions = state.activeUser?.role === "teacher" ? state.teacherSubmissions : state.submissions;
  const submission = visibleSubmissions[state.currentSubmission];
  if (!submission) return;
  submissionTitle.textContent = submission.studentName ? `${submission.studentName} · ${submission.lessonTitle}` : submission.lessonTitle;
  const scores = Object.entries(submission.scores || {}).map(([name, value]) => `<span>${escapeHtml(name)}: <strong>${escapeHtml(value)}</strong></span>`).join(" · ");
  const detectedNotes = submission.analysis?.uniqueDetected?.length ? `<p><strong>Notas detectadas:</strong> ${submission.analysis.uniqueDetected.map(escapeHtml).join(", ")}</p>` : "";
  const metrics = submission.analysis?.metrics ? `
    <div class="analysis-metrics">
      <span>Tempo: <strong>${submission.analysis.tempoDetected ?? "-"}</strong></span>
      <span>Entrada: <strong>${Number.isFinite(submission.analysis.metrics.meanOnsetErrorMs) ? `${submission.analysis.metrics.meanOnsetErrorMs} ms` : "-"}</strong></span>
      <span>Duracion: <strong>${Number.isFinite(submission.analysis.metrics.meanDurationErrorMs) ? `${submission.analysis.metrics.meanDurationErrorMs} ms` : "-"}</strong></span>
      <span>Afinacion: <strong>${Number.isFinite(submission.analysis.metrics.meanPitchErrorCents) ? `${submission.analysis.metrics.meanPitchErrorCents} cents` : "-"}</strong></span>
      <span>Volumen: <strong>${Number.isFinite(submission.analysis.metrics.audio?.meanVolumeDb) ? `${submission.analysis.metrics.audio.meanVolumeDb} dB` : "-"}</strong></span>
      <span>Notas: <strong>${Number.isFinite(submission.analysis.metrics.noteAccuracy) ? `${submission.analysis.metrics.noteAccuracy}%` : "-"}</strong></span>
      <span>Confiables: <strong>${Number.isFinite(submission.analysis.metrics.reliableCompletion) ? `${submission.analysis.metrics.reliableCompletion}%` : "-"}</strong></span>
      <span>Dudosas: <strong>${Number.isFinite(submission.analysis.metrics.unreliableNotes) ? submission.analysis.metrics.unreliableNotes : "-"}</strong></span>
      <span>Huella: <strong>${escapeHtml(submission.analysis.metrics.takeFingerprint || "-")}</strong></span>
    </div>
  ` : "";
  const issues = submission.analysis?.issues?.length ? `
    <div class="analysis-issues">
      <strong>Lectura tecnica</strong>
      <ul>${submission.analysis.issues.slice(0, 4).map((issue) => `<li>${escapeHtml(issue)}</li>`).join("")}</ul>
    </div>
  ` : "";
  const comparisonTable = submission.analysis?.comparison?.pairs?.length ? `
    <div class="analysis-table-wrap">
      <table class="analysis-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Esperada</th>
            <th>Detectada</th>
            <th>Afinacion</th>
            <th>Entrada</th>
            <th>Duracion</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${submission.analysis.comparison.pairs.slice(0, 12).map((pair) => `
            <tr class="${escapeHtml(severityClassForPair(pair))}">
              <td>${pair.index + 1}</td>
              <td>${escapeHtml(pair.expectedNote || "-")}</td>
              <td>${escapeHtml(pair.octaveCorrected && pair.comparedNote ? `${pair.detectedNote} -> ${pair.comparedNote}` : pair.detectedNote || "-")}</td>
              <td>${Number.isFinite(pair.centsError) ? `${pair.centsError > 0 ? "+" : ""}${escapeHtml(pair.centsError)} cents` : "-"}</td>
              <td>${Number.isFinite(pair.onsetErrorMs) ? `${pair.onsetErrorMs > 0 ? "+" : ""}${pair.onsetErrorMs} ms` : "-"}</td>
              <td>${Number.isFinite(pair.durationErrorMs) ? `${pair.durationErrorMs > 0 ? "+" : ""}${pair.durationErrorMs} ms` : "-"}</td>
              <td><span class="analysis-status ${escapeHtml(severityClassForPair(pair))}">${escapeHtml(pairStatusLabel(pair))}</span></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  ` : "";
  const controls = state.activeUser?.role === "teacher" ? `
    <div class="teacher-reply">
      <textarea id="teacher-message" placeholder="Escribir correccion para el alumno...">${escapeHtml(submission.teacherReply || "")}</textarea>
      <div class="reply-actions">
        <button type="button" data-action="approve">Aprobar clase</button>
        <button type="button" data-action="repeat">Pedir repeticion</button>
      </div>
    </div>
  ` : "";
  const audioBlock = submission.audioPath ? `
    <div class="submission-audio">
      <strong>Audio de la entrega</strong>
      <audio id="submission-audio-player" controls preload="metadata"></audio>
      <span id="submission-audio-status">Preparando audio...</span>
    </div>
  ` : `
    <div class="submission-audio is-empty">
      <strong>Audio de la entrega</strong>
      <span>Esta entrega no tiene audio asociado.</span>
    </div>
  `;
  submissionDetail.className = "submission-detail-card";
  submissionDetail.innerHTML = `
    <h3>${escapeHtml(submission.status)}</h3>
    ${audioBlock}
    ${scores ? `<p>${scores}</p>` : ""}
    ${metrics}
    ${detectedNotes}
    ${issues}
    ${comparisonTable}
    <p>${sanitizeFeedbackHtml(submission.feedback?.text || "")}</p>
    ${submission.teacherReply ? `<p><strong>Respuesta enviada:</strong> ${escapeHtml(submission.teacherReply)}</p>` : ""}
    ${controls}
  `;
  loadSubmissionAudio(submission);
}

async function reviewSubmission(action) {
  const submission = state.teacherSubmissions[state.currentSubmission];
  if (!submission || state.activeUser?.role !== "teacher") return;
  const teacherReply = $("#teacher-message")?.value.trim() || "";
  const data = await fetchJson(`/api/submissions/${submission.id}/review`, {
    method: "POST",
    headers: { ...authHeaders(), "content-type": "application/json" },
    body: JSON.stringify({ action, teacherReply })
  });
  state.teacherSubmissions = state.teacherSubmissions.map((item) => item.id === data.submission.id ? data.submission : item);
  renderSubmissions();
}

async function assignStudentToTeacher() {
  const studentId = studentAssignSelect.value;
  if (!studentId || state.activeUser?.role !== "teacher") return;
  const data = await fetchJson("/api/teacher/students", {
    method: "POST",
    headers: { ...authHeaders(), "content-type": "application/json" },
    body: JSON.stringify({ studentId, teacherId: state.activeUser.id })
  });
  state.teacherSubmissions = data.bootstrap.teacherState?.submissions || [];
  state.assignedStudents = data.bootstrap.teacherState?.assignedStudents || [];
  state.availableStudents = data.bootstrap.teacherState?.availableStudents || [];
  renderAssignments();
  renderSubmissions();
}

async function createStudentFromTeacher() {
  if (state.activeUser?.role !== "teacher") return;
  const name = createStudentName.value.trim();
  const email = createStudentEmail.value.trim();
  const password = createStudentPassword.value;
  const data = await fetchJson("/api/teacher/create-student", {
    method: "POST",
    headers: { ...authHeaders(), "content-type": "application/json" },
    body: JSON.stringify({ name, email, password, teacherId: state.activeUser.id })
  });
  createStudentName.value = "";
  createStudentEmail.value = "";
  createStudentPassword.value = "";
  state.teacherSubmissions = data.bootstrap.teacherState?.submissions || [];
  state.assignedStudents = data.bootstrap.teacherState?.assignedStudents || [];
  state.availableStudents = data.bootstrap.teacherState?.availableStudents || [];
  state.studentCount = data.bootstrap.studentCount || state.studentCount;
  renderSessionMeta();
  renderAssignments();
  renderSubmissions();
  authMessage.textContent = "Alumno creado y asignado correctamente.";
}

function setLessonMode(mode) {
  const target = mode === "theory" ? "theory" : "instrument";
  const instrumentContent = $("#instrument-content");
  const theoryContent = $("#theory-content");
  const viewInstrumentButton = $("#view-instrument");
  const viewTheoryButton = $("#view-theory");
  if (instrumentContent) instrumentContent.hidden = target !== "instrument";
  if (theoryContent) theoryContent.hidden = target !== "theory";
  viewInstrumentButton?.classList.toggle("is-active", target === "instrument");
  viewTheoryButton?.classList.toggle("is-active", target === "theory");
}

document.addEventListener("click", async (event) => {
  const lessonButton = event.target.closest("[data-lesson]");
  const viewTab = event.target.closest("[data-view]");
  const lessonModeButton = event.target.closest("[data-lesson-mode]");
  const submissionButton = event.target.closest("[data-submission]");
  const teacherAction = event.target.closest("[data-action]");

  if (lessonModeButton) {
    setLessonMode(lessonModeButton.dataset.lessonMode);
  }

  if (lessonButton) {
    state.currentLesson = Number(lessonButton.dataset.lesson);
    if (lessonButton.dataset.kind === "theory") {
      setLessonMode("theory");
    } else if (lessonButton.dataset.kind === "instrument") {
      setLessonMode("instrument");
    }
    resetFeedbackPanel();
    renderLesson();
    persistProgress().catch((error) => {
      authMessage.textContent = `Clase cambiada, pero no se pudo guardar el progreso: ${error.message}`;
    });
  }

  if (viewTab) {
    document.querySelectorAll(".view-tab").forEach((button) => button.classList.remove("is-active"));
    viewTab.classList.add("is-active");
    document.querySelectorAll(".app-view").forEach((view) => view.classList.remove("is-active"));
    $(`#${viewTab.dataset.view}-view`).classList.add("is-active");
  }

  if (submissionButton) {
    state.currentSubmission = Number(submissionButton.dataset.submission);
    renderSubmissions();
  }

  if (teacherAction) {
    await reviewSubmission(teacherAction.dataset.action);
  }
});

signInButton.addEventListener("click", async () => {
  try {
    await signIn();
    await loadBootstrap();
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

signUpButton.addEventListener("click", async () => {
  try {
    await signUp();
    await loadBootstrap();
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

signOutButton.addEventListener("click", signOut);
demoEnterButton.addEventListener("click", async () => {
  const userId = demoUserSelect.value;
  if (!userId) {
    authMessage.textContent = uiText("selectedStudentRequired");
    return;
  }
  setStoredDemoUserId(userId);
  await loadBootstrap();
});
demoCreateStudentButton.addEventListener("click", async () => {
  try {
    await createDemoStudentAndEnter();
  } catch (error) {
    authMessage.textContent = error.message;
  }
});
assignStudentButton.addEventListener("click", async () => {
  try {
    await assignStudentToTeacher();
  } catch (error) {
    authMessage.textContent = error.message;
  }
});
createStudentButton.addEventListener("click", async () => {
  try {
    await createStudentFromTeacher();
  } catch (error) {
    authMessage.textContent = error.message;
  }
});
if (languageSelect) {
  languageSelect.addEventListener("change", () => {
    state.language = languageSelect.value;
    saveLanguage(state.language);
    rerenderForLanguageChange();
  });
}

recordToggle.addEventListener("click", async () => {
  if (!state.activeUser) {
    recordingState.textContent = uiText("signInPrompt");
    feedbackBox.textContent = state.config?.demoMode
      ? (state.language === "en" ? "Choose a demo student before recording." : "Elegí un alumno demo antes de grabar.")
      : !state.config?.authEnabled
        ? (state.language === "en" ? "Choose or create a local student before recording." : "Elegí o crea un alumno local antes de grabar.")
      : (state.language === "en" ? "Sign in as a student before recording." : "Inicia sesion como alumno antes de grabar.");
    return;
  }
  if (state.activeUser.role !== "student") {
    recordingState.textContent = uiText("onlyStudents");
    feedbackBox.textContent = state.language === "en"
      ? "Exercise recording is available only for student users."
      : "La grabacion de ejercicios esta disponible solo para usuarios alumno.";
    return;
  }
  try {
    if (state.mediaRecorder && state.mediaRecorder.state === "recording") stopRecording();
    else await startRecording();
  } catch (error) {
    recordToggle.textContent = uiText("record");
    recordToggle.classList.remove("active");
    recordingState.textContent = state.language === "en" ? "Microphone blocked" : "Microfono bloqueado";
    feedbackBox.textContent = state.language === "en"
      ? `Could not access the microphone: ${error.message}. Check browser permissions or upload audio.`
      : `No se pudo acceder al microfono: ${error.message}. Revisa permisos del navegador o subi un audio.`;
  }
});

analyzeButton.addEventListener("click", analyzeWithBackend);
clearRecordingButton.addEventListener("click", clearCurrentRecording);
$("#demo-analysis").addEventListener("click", analyzeDemo);
sendTeacher.addEventListener("click", sendToTeacher);
$("#upload-audio-button")?.addEventListener("click", () => {
  if (audioFileInput.disabled) return;
  audioFileInput.click();
});
audioFileInput.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  loadAudioBlob(file, uiText("audioReady"));
});
audioPlayback.addEventListener("loadedmetadata", () => {
  if (state.audioBlob) {
    const duration = Number.isFinite(audioPlayback.duration) ? `${audioPlayback.duration.toFixed(2)} s` : "duracion desconocida";
    updateTakeMeta(duration);
  }
  if (state.lastFeedback?.analysis) renderAudioMarkers(state.lastFeedback.analysis);
});
audioPlayback.addEventListener("timeupdate", syncActiveAudioMarker);
audioMarkerRail.addEventListener("click", (event) => {
  const target = event.target.closest("[data-time]");
  if (!target) return;
  audioPlayback.currentTime = Number(target.dataset.time || 0);
  audioPlayback.play().catch(() => {});
  syncActiveAudioMarker();
});
audioMarkerList.addEventListener("click", (event) => {
  const target = event.target.closest("[data-time]");
  if (!target) return;
  audioPlayback.currentTime = Number(target.dataset.time || 0);
  audioPlayback.play().catch(() => {});
  syncActiveAudioMarker();
});
copyTabButton.addEventListener("click", async () => {
  const lesson = lessons[state.currentLesson];
  const localizedLesson = lessonText(lesson);
  const song = localizeSong(lesson.song, state.language);
  const activeLessonTab = getActiveLessonTab(lesson);
  const activeVariantLabel = getActiveVariantLabel();
  const practiceSongs = lesson.song?.songs?.length
    ? song.songs.map((item, index) => `${index + 1}. ${item}`).join("\n")
    : song.tab;
  const variantHeader = activeVariantLabel ? ` (${activeVariantLabel})` : "";
  const text = `${localizedLesson.title}\n\n${uiText("exercise")}${variantHeader}\n${activeLessonTab}\n\n${state.language === "en" ? "Practice songs" : "Canciones de practica"}\n${song.style}\n${practiceSongs}\n\n${uiText("rhythm")}: ${localizedLesson.rhythmGuide}\n${uiText("fingering")}: ${localizedLesson.fingering}`;
  try {
    await navigator.clipboard.writeText(text);
    copyTabButton.textContent = uiText("copied");
    setTimeout(() => {
      copyTabButton.textContent = uiText("copyTab");
    }, 1200);
  } catch {
    copyTabButton.textContent = uiText("copyFailed");
    setTimeout(() => {
      copyTabButton.textContent = uiText("copyTab");
    }, 1400);
  }
});
if (variantExerciseButton) {
  variantExerciseButton.addEventListener("click", generateExerciseVariant);
}
if (resetVariantButton) {
  resetVariantButton.addEventListener("click", resetExerciseVariant);
}
playBassMidiButton.addEventListener("click", () => {
  playSongMidi("bass").catch((error) => {
    authMessage.textContent = error.message;
    stopSongMidi();
  });
});
playSongMidiButton.addEventListener("click", () => {
  playSongMidi("full").catch((error) => {
    authMessage.textContent = error.message;
    stopSongMidi();
  });
});
metronomeButton.addEventListener("click", () => {
  playMetronome().catch((error) => {
    authMessage.textContent = error.message;
    stopMetronome();
  });
});
  if (practiceTempoInput) {
  practiceTempoInput.addEventListener("change", async () => {
    const previousMidiMode = state.isMidiPlaying ? state.midiMode : null;
    const wasMetronomePlaying = state.isMetronomePlaying;
    state.practiceTempo = Math.max(35, Math.min(220, Number(practiceTempoInput.value || lessons[state.currentLesson].tempo || 80)));
    practiceTempoInput.value = String(getPracticeTempo());
    renderBassClefStaff(getActiveLessonTab(), getPracticeTempo());
    const lessonForRender = lessons[state.currentLesson];
    renderLessonAlphaTabExercise(state, getActiveLessonTab(lessonForRender), getPracticeTempo(), state.language, lessonText(lessonForRender).title);
    if (metronomeButton) metronomeButton.textContent = wasMetronomePlaying
      ? `${uiText("stop")} ${uiText("metronome").toLowerCase()} (${getPracticeTempo()} BPM)`
      : `${uiText("metronome")} ${getPracticeTempo()} BPM`;
    if (wasMetronomePlaying) {
      stopMetronome();
      await playMetronome();
    }
    if (previousMidiMode) {
      stopSongMidi();
      await playSongMidi(previousMidiMode);
    }
  });
}
downloadSongMidiButton.addEventListener("click", downloadSongMidi);
if (tunerToggle) {
  tunerToggle.addEventListener("click", () => {
    if (state.tuner) stopTuner(state, () => state.language);
    else startTuner(state, () => state.language);
  });
}
if (alphaTabFileInput) {
  alphaTabFileInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    loadAlphaTabFile(file).catch((error) => {
      alphaTabStatus.textContent = error.message || "No se pudo cargar el archivo";
    });
  });
}
if (alphaTabPlayButton) {
  alphaTabPlayButton.addEventListener("click", () => {
    if (!state.alphaTabApi) return;
    try {
      state.alphaTabApi.playPause();
    } catch (error) {
      alphaTabStatus.textContent = error.message || "No se pudo reproducir";
    }
  });
}
if (alphaTabStopButton) {
  alphaTabStopButton.addEventListener("click", () => {
    if (!state.alphaTabApi) return;
    try {
      state.alphaTabApi.stop();
    } catch (error) {
      alphaTabStatus.textContent = error.message || "No se pudo detener";
    }
  });
}

const alphaTabFullscreenButton = $("#alphatab-fullscreen");
if (alphaTabFullscreenButton && alphaTabViewer) {
  alphaTabFullscreenButton.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement === alphaTabViewer) {
        await document.exitFullscreen();
      } else {
        await alphaTabViewer.requestFullscreen();
      }
    } catch (error) {
      alphaTabStatus.textContent = error.message || uiText("fullscreenUnsupported");
    }
  });
  document.addEventListener("fullscreenchange", () => {
    const isFs = document.fullscreenElement === alphaTabViewer;
    alphaTabFullscreenButton.textContent = isFs ? uiText("fullscreenExit") : uiText("fullscreenEnter");
    if (state.alphaTabApi) {
      try { state.alphaTabApi.render(); } catch {}
    }
  });
}

$("#mark-approved").addEventListener("click", async () => {
  if (state.activeUser?.role !== "student") return;
  if (!state.approved.includes(state.currentLesson)) {
    state.approved.push(state.currentLesson);
    state.approved.sort((a, b) => a - b);
  }
  await persistProgress();
  renderLesson();
});

window.addEventListener("resize", drawBassCanvas);

async function init() {
  drawBassCanvas();
  loadStoredSession();
  await fetchConfig();
  renderLanguage();
  renderAuthUi();
  renderSessionMeta();
  renderLesson();
  renderAlphaTabRepertoire();
  renderAlphaTabTracks();
  await fetchGpLibrary();
  updateAlphaTabButtons();
  renderAssignments();
  renderSubmissions();
  resetFeedbackPanel();
  if (state.config?.demoMode) {
    authMessage.textContent = uiText("demoActive");
    await loadBootstrap();
  } else if (!state.config?.authEnabled) {
    authMessage.textContent = uiText("localActive");
    await loadBootstrap();
  } else if (state.session?.access_token) {
    await loadBootstrap();
  } else {
    authMessage.textContent = state.config.authEnabled
      ? uiText("authInitial")
      : (state.language === "en" ? "Configure SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY to enable authentication." : "Configura SUPABASE_URL, SUPABASE_ANON_KEY y SUPABASE_SERVICE_ROLE_KEY para habilitar autenticacion.");
  }
}

init().catch((error) => {
  authMessage.textContent = error.message;
});

import { 
  ALPHATAB_SCRIPT_URL, 
  ALPHATAB_FONT_URL, 
  ALPHATAB_SOUNDFONT_URL 
} from "../constants.js";
import { 
  alphaTabPlayButton, 
  alphaTabStopButton, 
  alphaTabSpeedSelect, 
  alphaTabTracksContainer, 
  alphaTabTrackHint, 
  alphaTabStatus, 
  alphaTabViewer 
} from "../app-dom.js";
import { asciiTabToAlphaTex } from "../alphatex.js";
import { localizeRepertoireData, t } from "../i18n.js";
import { alphaTabRepertoireData } from "../lesson-data.js";

export function updateAlphaTabButtons(api, language) {
  const enabled = Boolean(api);
  if (alphaTabPlayButton) alphaTabPlayButton.disabled = !enabled;
  if (alphaTabStopButton) alphaTabStopButton.disabled = !enabled;
  if (alphaTabSpeedSelect) alphaTabSpeedSelect.disabled = !enabled;
  if (enabled && alphaTabSpeedSelect) {
    const speed = parseFloat(alphaTabSpeedSelect.value);
    if (Number.isFinite(speed) && speed > 0) {
      try { api.playbackSpeed = speed; } catch {}
    }
  }
}

export function getTrackDisplayName(track) {
  return String(track?.name || track?.shortName || "").trim();
}

export function normalizeAlphaTabTracks(tracks) {
  if (!tracks) return [];
  if (Array.isArray(tracks)) return tracks;
  if (typeof tracks[Symbol.iterator] === "function") return Array.from(tracks);
  return Object.values(tracks).filter(Boolean);
}

export function extractAlphaTabTracks(...sources) {
  for (const source of sources) {
    const tracks = normalizeAlphaTabTracks(source?.score?.tracks || source?.tracks || source);
    if (tracks.length) return tracks;
  }
  return [];
}

function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function renderAlphaTabTracks(state, language, onTrackView, onTrackMute) {
  if (!alphaTabTracksContainer) return;
  const tracks = state.alphaTabTracks;
  if (!tracks.length) {
    alphaTabTracksContainer.innerHTML = `<p class="helper-text">${language === "en" ? "No tracks loaded yet. Open a GP/MusicXML file to see them here." : "Todavía no hay pistas cargadas. Abrí un archivo GP/MusicXML para verlas acá."}</p>`;
    if (alphaTabTrackHint) alphaTabTrackHint.textContent = t(language, "loadFileForTracks");
    updateAlphaTabButtons(state.alphaTabApi, language);
    return;
  }

  if (alphaTabTrackHint) {
    alphaTabTrackHint.textContent = state.alphaTabVisibleTrackIndex == null
      ? (language === "en" ? `${tracks.length} track${tracks.length === 1 ? "" : "s"} visible` : `${tracks.length} pista${tracks.length === 1 ? "" : "s"} visible${tracks.length === 1 ? "" : "s"}`)
      : (language === "en" ? `Showing track ${state.alphaTabVisibleTrackIndex + 1} of ${tracks.length}` : `Mostrando pista ${state.alphaTabVisibleTrackIndex + 1} de ${tracks.length}`);
  }

  const allTracksActive = state.alphaTabVisibleTrackIndex == null;
  const allTracksButton = `
    <div class="alphatab-track alphatab-track-all ${allTracksActive ? "is-visible" : ""}">
      <div>
        <span class="alphatab-track-index">${language === "en" ? "All" : "Todas"}</span>
        <span class="alphatab-track-name">${language === "en" ? "Full score" : "Partitura completa"}</span>
        <span class="alphatab-track-meta">${language === "en" ? `${tracks.length} rendered track${tracks.length === 1 ? "" : "s"}` : `${tracks.length} pista${tracks.length === 1 ? "" : "s"} renderizada${tracks.length === 1 ? "" : "s"}`}</span>
      </div>
      <button type="button" class="mini-button secondary" data-track-view="all" ${allTracksActive ? "disabled" : ""}>${language === "en" ? "View" : "Ver"}</button>
    </div>
  `;

  alphaTabTracksContainer.innerHTML = allTracksButton + tracks.map((track, index) => {
    const name = getTrackDisplayName(track) || `Pista ${index + 1}`;
    const isMuted = Boolean(track?.playbackInfo?.isMute);
    const isVisible = state.alphaTabVisibleTrackIndex === index;
    return `
      <div class="alphatab-track ${isMuted ? "is-muted" : ""} ${isVisible ? "is-visible" : ""}">
        <div>
          <span class="alphatab-track-index">${language === "en" ? "Track" : "Pista"} ${index + 1}</span>
          <span class="alphatab-track-name">${escapeHtml(name)}</span>
          <span class="alphatab-track-meta">${escapeHtml(track?.shortName || `${language === "en" ? "Track" : "Pista"} ${index + 1}`)} · ${isMuted ? (language === "en" ? "Muted" : "Muteada") : (language === "en" ? "Active" : "Activa")}</span>
        </div>
        <div class="alphatab-track-actions">
          <button type="button" class="mini-button secondary" data-track-view="${index}" ${isVisible ? "disabled" : ""}>${language === "en" ? "View" : "Ver"}</button>
          <button type="button" class="mini-button secondary" data-track-mute="${index}" aria-pressed="${isMuted ? "true" : "false"}">
            ${isMuted ? (language === "en" ? "Activate" : "Activar") : (language === "en" ? "Mute" : "Mutear")}
          </button>
        </div>
      </div>
    `;
  }).join("");

  alphaTabTracksContainer.querySelectorAll("[data-track-view]").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.dataset.trackView;
      const index = value === "all" ? null : Number(value);
      onTrackView(index);
    });
  });

  alphaTabTracksContainer.querySelectorAll("[data-track-mute]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.trackMute);
      onTrackMute(index);
    });
  });
}

export function scaleForTrackCount(trackCount) {
  if (trackCount <= 1) return 0.95;
  if (trackCount === 2) return 0.85;
  if (trackCount <= 3) return 0.75;
  if (trackCount <= 4) return 0.7;
  if (trackCount <= 6) return 0.6;
  return 0.55;
}

export function getEffectiveScale(trackCount, isFullscreen) {
  const baseScale = scaleForTrackCount(trackCount);
  if (!isFullscreen) return baseScale;
  const unscaledSystemHeight = 90 + 110 * Math.max(1, trackCount);
  const targetHeight = window.innerHeight * 0.88;
  const proportionalScale = targetHeight / unscaledSystemHeight;
  return Math.max(baseScale, Math.min(1.6, proportionalScale));
}

export function resizeAlphaTabViewerToFitHalfSong(viewer, state) {
  if (!viewer) return;
  window.requestAnimationFrame(() => {
    const trackCount = Math.max(1, state.alphaTabTracks.length || 1);
    const isFs = document.fullscreenElement === viewer;
    const scale = getEffectiveScale(trackCount, isFs);
    const headerPx = Math.max(60, Math.round(90 * scale));
    const perTrackPx = Math.max(60, Math.round(110 * scale));
    const systemHeight = headerPx + trackCount * perTrackPx;
    const padding = 32;
    const targetHeight = Math.min(
      Math.max(180, systemHeight + padding),
      Math.round(window.innerHeight * 0.92)
    );
    viewer.style.height = `${targetHeight}px`;
    viewer.style.maxHeight = `${targetHeight}px`;
    viewer.style.minHeight = "0";
  });
}

export function attachAlphaTabCursorFollower(api, viewer, state, onAlphaTabEvent) {
  if (!api || !viewer) return;
  let lastSystemTop = -Infinity;
  const followCursor = () => {
    if (!viewer.isConnected) return;
    const barCursor = viewer.querySelector(".at-cursor-bar");
    if (!barCursor) return;
    const cursorRect = barCursor.getBoundingClientRect();
    const viewerRect = viewer.getBoundingClientRect();
    const cursorTopInViewer = Math.round(cursorRect.top - viewerRect.top + viewer.scrollTop);
    if (Math.abs(cursorTopInViewer - lastSystemTop) < 20) return;
    lastSystemTop = cursorTopInViewer;
    const topMargin = 12;
    const targetTop = Math.max(0, cursorTopInViewer - topMargin);
    viewer.scrollTo({ top: targetTop, behavior: "smooth" });
  };
  const event = api.playerPositionChanged || api.playerPositionChangedAll;
  if (event) {
    onAlphaTabEvent(event, () => {
      if (state.alphaTabFollowerRaf) return;
      state.alphaTabFollowerRaf = window.requestAnimationFrame(() => {
        state.alphaTabFollowerRaf = null;
        followCursor();
      });
    });
  }
}

export async function ensureAlphaTabLibrary(state) {
  if (window.alphaTab?.AlphaTabApi) return window.alphaTab;
  if (state.alphaTabScriptPromise) return state.alphaTabScriptPromise;

  state.alphaTabScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.defer = true;
    script.src = ALPHATAB_SCRIPT_URL;
    script.onload = () => resolve(window.alphaTab);
    script.onerror = () => {
      state.alphaTabScriptPromise = null;
      reject(new Error("No se pudo cargar AlphaTab"));
    };
    document.head.appendChild(script);
  });

  return state.alphaTabScriptPromise;
}

const lessonAlphaTabContainer = document.querySelector("#lesson-alphatab");

export async function ensureLessonAlphaTabApi(state) {
  if (!lessonAlphaTabContainer) return null;
  if (state.lessonAlphaTabApi) return state.lessonAlphaTabApi;
  const library = await ensureAlphaTabLibrary(state);
  if (!library?.AlphaTabApi) return null;
  lessonAlphaTabContainer.innerHTML = "";
  const api = new library.AlphaTabApi(lessonAlphaTabContainer, {
    core: {
      scriptFile: ALPHATAB_SCRIPT_URL,
      fontDirectory: ALPHATAB_FONT_URL,
      engine: "svg",
      tex: true,
      useWorkers: true
    },
    player: {
      enablePlayer: true,
      soundFont: ALPHATAB_SOUNDFONT_URL,
      scrollElement: lessonAlphaTabContainer,
      enableCursor: true,
      enableAnimatedBeatCursor: true,
      enableElementHighlighting: true,
      playerMode: 1
    },
    display: { staveProfile: "ScoreTab", layoutMode: "Page" }
  });
  try { api.masterVolume = 0; } catch {}
  state.lessonAlphaTabApi = api;
  return api;
}

export function renderLessonAlphaTabExercise(state, tab, tempo, language, title = "Ejercicio") {
  if (!lessonAlphaTabContainer) return;
  if (!tab || !tab.trim()) {
    lessonAlphaTabContainer.innerHTML = `<p class="helper-text">${language === "en" ? "No tab available for this lesson." : "Sin tablatura para esta lección."}</p>`;
    state.lessonAlphaTabApi = null;
    return;
  }
  const tex = asciiTabToAlphaTex(tab, { tempo, title });
  ensureLessonAlphaTabApi(state).then((api) => {
    if (!api) return;
    try { api.tex(tex); }
    catch (error) { console.error("[lessonAlphaTab] tex error", error); }
  }).catch((error) => {
    lessonAlphaTabContainer.innerHTML = `<p class="helper-text">${error.message}</p>`;
  });
}

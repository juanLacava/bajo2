import { getInitialLanguage } from "./i18n.js";
import { localizeLesson } from "./i18n.js";
import { t } from "./i18n.js";

export const SESSION_KEY = "bajo_supabase_session";
export const PODCAST_VOICE_KEY = "bajo_podcast_voice";
export const DEMO_USER_KEY = "bajo_demo_user_id";

export const state = {
  config: null,
  language: getInitialLanguage(),
  session: null,
  currentLesson: 0,
  currentSubmission: 0,
  audioContext: null,
  metronomeContext: null,
  midiTimeouts: [],
  midiStopTimer: null,
  isMidiPlaying: false,
  midiMode: null,
  midiMaster: null,
  midiNodes: [],
  midiSamples: null,
  bassBuffers: new Map(),
  soundFontScripts: new Set(),
  soundFontBuffers: new Map(),
  soundFontAvailable: false,
  alphaTabApi: null,
  alphaTabObjectUrl: null,
  alphaTabLoadedName: "",
  alphaTabReady: false,
  alphaTabScriptPromise: null,
  alphaTabTracks: [],
  alphaTabVisibleTrackIndex: null,
  gpLibraryFiles: [],
  metronomeTimeouts: [],
  metronomeInterval: null,
  isMetronomePlaying: false,
  metronomeSubdivision: 1,
  practiceTempo: null,
  exerciseVariants: new Map(),
  exerciseVariantCounts: new Map(),
  mediaRecorder: null,
  chunks: [],
  tuner: null,
  lessonCursorRaf: null,
  audioBlob: null,
  audioTakeId: "",
  audioTakeLabel: "",
  micAudioContext: null,
  micAnalyser: null,
  micSource: null,
  micMeterFrame: null,
  micPeakLevel: 0,
  lastFeedback: null,
  users: [],
  activeUser: null,
  studentCount: 0,
  approved: [],
  submissions: [],
  teacherSubmissions: [],
  assignedStudents: [],
  availableStudents: [],
  submissionAudioUrls: new Map()
};

export const uiText = (key, values) => t(state.language, key, values);
export const lessonText = (lesson, index = state.currentLesson) => localizeLesson(lesson, index, state.language);

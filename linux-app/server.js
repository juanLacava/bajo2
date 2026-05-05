import { createServer as createHttpServer } from "node:http";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { basename, extname, join, normalize, relative, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

import { lessons as sharedLessons } from "./shared/lessons.js";
import {
  convertToWav as convertToWavCore,
  detectAudioStats,
  detectOnsets,
  detectPitch,
  parseAubioTimes,
  parsePitchOutput
} from "./lib/audio-tools.js";
import { compareWithBestReferenceWindow, compareWithReferenceDTW } from "./lib/comparison.js";
import { buildFeedbackContext, buildFeedbackText, localFeedback } from "./lib/feedback.js";
import { scoreAnalysis as scoreAnalysisCore } from "./lib/scoring.js";
import {
  chooseSegmentation as chooseSegmentationCore,
  groupNotes as groupNotesCore,
  legacyGroupNotes as legacyGroupNotesCore,
  segmentNotesByExpectedGrid as segmentNotesByExpectedGridCore,
  segmentNotesByOnsets as segmentNotesByOnsetsCore
} from "./lib/segmentation.js";

function loadDotEnv(path = ".env") {
  if (!existsSync(path)) return;
  const content = readFileSync(path, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex < 1) continue;
    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim().replace(/^['"]|['"]$/g, "");
    process.env[key] ||= value;
  }
}

loadDotEnv();

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const UPLOAD_DIR = process.env.ELECTRON_RUN === "true" 
  ? join(process.env.HOME, ".config", "bajo-coach-ia", "uploads")
  : join(ROOT, "uploads");
const DATA_DIR = process.env.ELECTRON_RUN === "true"
  ? join(process.env.HOME, ".config", "bajo-coach-ia", "data")
  : join(ROOT, "data");
const PODCAST_DIR = join(ROOT, "podcasts");
const STATE_PATH = join(DATA_DIR, "app-state.json");

// Asegurar directorios
await mkdir(UPLOAD_DIR, { recursive: true });
await mkdir(DATA_DIR, { recursive: true });
const GP_LIBRARY_DIR = resolve(process.env.GP_LIBRARY_DIR || join(process.env.HOME || ROOT, "Descargas", "gp"));
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const PUBLIC_FILES = new Set([
  "/index.html",
  "/app.js",
  "/styles.css",
  "/frontend/constants.js",
  "/frontend/i18n.js",
  "/frontend/lesson-data.js",
  "/frontend/theory-data.js",
  "/frontend/utils.js",
  "/shared/lessons.js"
]);
const PODCAST_FILE_EXTENSIONS = new Set([".mp3", ".wav", ".m4a", ".ogg", ".webm"]);
const SUBMISSION_AUDIO_EXTENSIONS = new Set([".wav", ".webm", ".mp3", ".m4a", ".ogg", ".audio"]);
const GP_FILE_EXTENSIONS = new Set([".gp", ".gp3", ".gp4", ".gp5", ".gpx", ".xml", ".musicxml", ".tex"]);
const LOCAL_AUDIO_PREFIX = "local/";
const SUPABASE_URL = process.env.SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const SUPABASE_AUDIO_BUCKET = process.env.SUPABASE_AUDIO_BUCKET || "submission-audio";
const SUPABASE_GP_BUCKET = process.env.SUPABASE_GP_BUCKET || "";
const TEACHER_EMAILS = new Set(
  String(process.env.TEACHER_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
);
const USE_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
const AUTH_ENABLED = Boolean(USE_SUPABASE && SUPABASE_ANON_KEY);
const DEMO_MODE = String(process.env.DEMO_MODE || "").toLowerCase() === "true";
const EFFECTIVE_SUPABASE = USE_SUPABASE && !DEMO_MODE;
const EFFECTIVE_AUTH = AUTH_ENABLED && !DEMO_MODE;
const AUDIO_PREPROCESS_ENABLED = String(process.env.AUDIO_PREPROCESS || "true").toLowerCase() !== "false";
const AUDIO_ANALYSIS_FILTER = process.env.AUDIO_ANALYSIS_FILTER || "highpass=f=30,lowpass=f=1800,dynaudnorm=f=80:g=9:p=0.78";

const lessons = sharedLessons;
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".wav": "audio/wav",
  ".webm": "audio/webm",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg"
};

const defaultState = {
  users: [
    { id: "8ecf4a09-f2df-4a8a-bca4-a7fca9b1c901", name: "Profesor Demo", role: "teacher", createdAt: new Date().toISOString() },
    { id: "770f55d4-0204-4468-a17a-bf16c2675f7a", name: "Juan", role: "student", createdAt: new Date().toISOString() },
    { id: "2c64280b-617e-4fd3-a8fc-93bbf3ff8bf0", name: "Lucia", role: "student", createdAt: new Date().toISOString() }
  ],
  progress: {
    "770f55d4-0204-4468-a17a-bf16c2675f7a": { approved: [0, 1], currentLesson: 2 },
    "2c64280b-617e-4fd3-a8fc-93bbf3ff8bf0": { approved: [0], currentLesson: 1 }
  },
  submissions: []
};

await mkdir(UPLOAD_DIR, { recursive: true });
await mkdir(DATA_DIR, { recursive: true });
await mkdir(PODCAST_DIR, { recursive: true });

async function ensureStateFile() {
  try {
    await readFile(STATE_PATH, "utf8");
  } catch {
    await writeFile(STATE_PATH, JSON.stringify(defaultState, null, 2));
  }
}

await ensureStateFile();

function supabaseHeaders(extra = {}) {
  return {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    ...extra
  };
}

async function supabaseRequest(method, path, { query, body, headers } = {}) {
  const url = new URL(`${SUPABASE_URL}${path}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    });
  }
  const response = await fetch(url, {
    method,
    headers: supabaseHeaders(headers),
    body
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(data?.message || data?.error || text || "Error en Supabase");
  }
  return data;
}

async function uploadToSupabaseStorage(path, buffer, contentType) {
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${SUPABASE_AUDIO_BUCKET}/${path}`, {
    method: "POST",
    headers: supabaseHeaders({
      "content-type": contentType,
      "x-upsert": "true"
    }),
    body: buffer
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(data?.message || data?.error || text || "Error subiendo audio a Supabase Storage");
  }
  return path;
}

function audioContentTypeFromPath(path) {
  const extension = extname(path).toLowerCase();
  if (extension === ".wav") return "audio/wav";
  if (extension === ".webm") return "audio/webm";
  if (extension === ".mp3") return "audio/mpeg";
  if (extension === ".m4a") return "audio/mp4";
  if (extension === ".ogg") return "audio/ogg";
  return "application/octet-stream";
}

function normalizeSubmissionAudioExtension(contentType = "") {
  if (contentType.includes("webm")) return ".webm";
  if (contentType.includes("wav")) return ".wav";
  if (contentType.includes("mpeg") || contentType.includes("mp3")) return ".mp3";
  if (contentType.includes("mp4") || contentType.includes("m4a")) return ".m4a";
  if (contentType.includes("ogg")) return ".ogg";
  return ".audio";
}

function isLocalSubmissionAudioPath(audioPath) {
  if (!String(audioPath || "").startsWith(LOCAL_AUDIO_PREFIX)) return false;
  const filename = String(audioPath).slice(LOCAL_AUDIO_PREFIX.length);
  return filename && filename === basename(filename) && SUBMISSION_AUDIO_EXTENSIONS.has(extname(filename).toLowerCase());
}

function resolveLocalSubmissionAudioPath(audioPath) {
  if (!isLocalSubmissionAudioPath(audioPath)) return null;
  const fullPath = resolve(UPLOAD_DIR, String(audioPath).slice(LOCAL_AUDIO_PREFIX.length));
  const pathInsideDirectory = relative(UPLOAD_DIR, fullPath);
  if (pathInsideDirectory.startsWith("..") || pathInsideDirectory.startsWith("/") || pathInsideDirectory.startsWith("\\")) return null;
  return fullPath;
}

async function persistAnalyzedAudio({ actor, uploadId, extension, body, contentType }) {
  const safeExtension = SUBMISSION_AUDIO_EXTENSIONS.has(extension) ? extension : ".audio";
  if (EFFECTIVE_SUPABASE && actor?.id) {
    const storagePath = `submissions/${actor.id}/${uploadId}${safeExtension}`;
    await uploadToSupabaseStorage(storagePath, body, contentType || audioContentTypeFromPath(storagePath));
    return storagePath;
  }
  return `${LOCAL_AUDIO_PREFIX}${uploadId}${safeExtension}`;
}

function canUseSubmittedAudioPath(audioPath, studentId) {
  if (!audioPath) return null;
  const normalized = String(audioPath);
  if (EFFECTIVE_SUPABASE) {
    return normalized.startsWith(`submissions/${studentId}/`) && SUBMISSION_AUDIO_EXTENSIONS.has(extname(normalized).toLowerCase())
      ? normalized
      : null;
  }
  return isLocalSubmissionAudioPath(normalized) ? normalized : null;
}

async function listSupabaseStorageObjects(bucket, prefix = "") {
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/list/${bucket}`, {
    method: "POST",
    headers: supabaseHeaders({ "content-type": "application/json" }),
    body: JSON.stringify({
      prefix,
      limit: 1000,
      offset: 0,
      sortBy: { column: "name", order: "asc" }
    })
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : [];
  if (!response.ok) {
    throw new Error(data?.message || data?.error || text || "Error leyendo Supabase Storage");
  }
  return Array.isArray(data) ? data : [];
}

async function downloadSupabaseStorageObject(bucket, path) {
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${encodeURI(path).replaceAll("%2F", "/")}`, {
    headers: supabaseHeaders()
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "No se pudo descargar el archivo de Supabase Storage");
  }
  return Buffer.from(await response.arrayBuffer());
}

function sendJson(response, status, payload) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

function sanitizePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const requested = decoded === "/" ? "/index.html" : decoded;
  if (!PUBLIC_FILES.has(requested)) return null;
  const fullPath = normalize(join(ROOT, requested));
  if (!fullPath.startsWith(ROOT)) return null;
  return fullPath;
}

function resolvePodcastPath(relativePath = "") {
  const safeRelative = normalize(String(relativePath || "")).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = resolve(PODCAST_DIR, safeRelative);
  const pathInsideDirectory = relative(PODCAST_DIR, fullPath);
  if (pathInsideDirectory.startsWith("..") || pathInsideDirectory === "" || pathInsideDirectory.startsWith("/") || pathInsideDirectory.startsWith("\\")) {
    return null;
  }
  if (!PODCAST_FILE_EXTENSIONS.has(extname(fullPath).toLowerCase())) return null;
  return fullPath;
}

async function handlePodcastAudio(response, url) {
  const filePath = resolvePodcastPath(url.searchParams.get("file") || "");
  if (!filePath) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }
  try {
    const content = await readFile(filePath);
    const type = mimeTypes[extname(filePath).toLowerCase()] || "application/octet-stream";
    response.writeHead(200, {
      "content-type": type,
      "cache-control": "no-store",
      "content-disposition": `inline; filename="${basename(filePath).replaceAll('"', "")}"`
    });
    response.end(content);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
}

function isAllowedGpFile(filePath) {
  return GP_FILE_EXTENSIONS.has(extname(filePath).toLowerCase());
}

function isAllowedSupabaseGpPath(filePath) {
  const normalized = normalize(String(filePath || ""));
  return Boolean(filePath)
    && !normalized.startsWith("..")
    && !normalized.startsWith("/")
    && !normalized.startsWith("\\")
    && isAllowedGpFile(filePath);
}

function resolveGpLibraryPath(relativePath = "") {
  const safeRelative = normalize(String(relativePath || "")).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = resolve(GP_LIBRARY_DIR, safeRelative);
  const pathInsideLibrary = relative(GP_LIBRARY_DIR, fullPath);
  if (pathInsideLibrary.startsWith("..") || pathInsideLibrary === "" || pathInsideLibrary.startsWith("/") || pathInsideLibrary.startsWith("\\")) {
    return null;
  }
  return fullPath;
}

async function collectGpFiles(directory = GP_LIBRARY_DIR, baseDirectory = GP_LIBRARY_DIR) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await collectGpFiles(fullPath, baseDirectory));
      continue;
    }
    if (!entry.isFile() || !isAllowedGpFile(fullPath)) continue;
    const filePath = relative(baseDirectory, fullPath);
    files.push({
      path: filePath,
      name: basename(fullPath),
      folder: relative(baseDirectory, directory),
      extension: extname(fullPath).slice(1).toLowerCase(),
      source: "local"
    });
  }
  return files.sort((a, b) => a.path.localeCompare(b.path, "es"));
}

async function collectSupabaseGpFiles(prefix = "") {
  if (!EFFECTIVE_SUPABASE || !SUPABASE_GP_BUCKET) return [];
  const entries = await listSupabaseStorageObjects(SUPABASE_GP_BUCKET, prefix);
  const files = [];
  for (const entry of entries) {
    const entryPath = prefix ? `${prefix.replace(/\/$/, "")}/${entry.name}` : entry.name;
    if (entry.id === null || entry.metadata === null) {
      files.push(...await collectSupabaseGpFiles(entryPath));
      continue;
    }
    if (!isAllowedSupabaseGpPath(entryPath)) continue;
    files.push({
      path: entryPath,
      name: basename(entryPath),
      folder: entryPath.includes("/") ? entryPath.split("/").slice(0, -1).join("/") : "Supabase",
      extension: extname(entryPath).slice(1).toLowerCase(),
      source: "supabase"
    });
  }
  return files.sort((a, b) => a.path.localeCompare(b.path, "es"));
}

async function handleGpFileList(response) {
  try {
    if (EFFECTIVE_SUPABASE && SUPABASE_GP_BUCKET) {
      const files = await collectSupabaseGpFiles();
      sendJson(response, 200, { source: "supabase", bucket: SUPABASE_GP_BUCKET, files });
      return;
    }
    const files = await collectGpFiles();
    sendJson(response, 200, { source: "local", directory: GP_LIBRARY_DIR, files });
  } catch (error) {
    sendJson(response, 200, {
      source: EFFECTIVE_SUPABASE && SUPABASE_GP_BUCKET ? "supabase" : "local",
      bucket: SUPABASE_GP_BUCKET || undefined,
      directory: GP_LIBRARY_DIR,
      files: [],
      error: error.message || "No se pudo leer la biblioteca GP"
    });
  }
}

async function handleGpFile(response, url) {
  const source = url.searchParams.get("source") || (EFFECTIVE_SUPABASE && SUPABASE_GP_BUCKET ? "supabase" : "local");
  const requestedPath = url.searchParams.get("path") || "";
  if (source === "supabase") {
    if (!EFFECTIVE_SUPABASE || !SUPABASE_GP_BUCKET || !isAllowedSupabaseGpPath(requestedPath)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }
    try {
      const content = await downloadSupabaseStorageObject(SUPABASE_GP_BUCKET, requestedPath);
      response.writeHead(200, {
        "content-type": "application/octet-stream",
        "cache-control": "no-store",
        "content-disposition": `inline; filename="${basename(requestedPath).replaceAll('"', "")}"`
      });
      response.end(content);
    } catch {
      response.writeHead(404);
      response.end("Not found");
    }
    return;
  }
  const filePath = resolveGpLibraryPath(requestedPath);
  if (!filePath || !isAllowedGpFile(filePath)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }
  try {
    const content = await readFile(filePath);
    response.writeHead(200, {
      "content-type": "application/octet-stream",
      "cache-control": "no-store",
      "content-disposition": `inline; filename="${basename(filePath).replaceAll('"', "")}"`
    });
    response.end(content);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
}

function getBearerToken(request) {
  const authHeader = request.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");
  return scheme?.toLowerCase() === "bearer" && token ? token : null;
}

function getDemoUserId(request, url) {
  return request.headers["x-demo-user-id"] || url?.searchParams.get("userId") || null;
}

async function readRequestBody(request) {
  const chunks = [];
  let total = 0;
  for await (const chunk of request) {
    total += chunk.length;
    if (total > MAX_UPLOAD_BYTES) {
      throw new Error("Archivo demasiado grande");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readJsonBody(request) {
  const body = await readRequestBody(request);
  return body.length ? JSON.parse(body.toString("utf8")) : {};
}

async function loadState() {
  const content = await readFile(STATE_PATH, "utf8");
  const parsed = JSON.parse(content);
  parsed.users ||= [];
  parsed.progress ||= {};
  parsed.submissions ||= [];
  return parsed;
}

async function saveState(state) {
  await writeFile(STATE_PATH, JSON.stringify(state, null, 2));
}

function getStudentIds(state) {
  return state.users.filter((user) => user.role === "student").map((user) => user.id);
}

function getProgressForUser(state, userId) {
  return state.progress[userId] || { approved: [], currentLesson: 0 };
}

function buildBootstrap(state, activeUserId) {
  const activeUser = state.users.find((user) => user.id === activeUserId) || state.users[0] || null;
  const studentIds = new Set(getStudentIds(state));
  const studentCount = studentIds.size;
  const assignedStudents = activeUser?.role === "teacher"
    ? state.users.filter((user) => user.role === "student")
    : [];
  return {
    users: state.users,
    activeUser,
    studentCount,
    studentState: activeUser?.role === "student"
      ? {
          progress: getProgressForUser(state, activeUser.id),
          submissions: state.submissions.filter((submission) => submission.studentId === activeUser.id)
        }
      : null,
    teacherState: {
      submissions: state.submissions,
      assignedStudents,
      availableStudents: []
    }
  };
}

async function loadSupabaseBootstrap(activeUserId) {
  const users = await supabaseRequest("GET", "/rest/v1/profiles", {
    query: { select: "*", order: "created_at.asc" }
  });
  const activeUser = users.find((user) => user.id === activeUserId) || users.find((user) => user.role === "student") || users[0] || null;
  const submissions = (await supabaseRequest("GET", "/rest/v1/submissions", {
    query: { select: "*", order: "created_at.desc" }
  })).map(formatSubmissionSummary);
  const students = users.filter((user) => user.role === "student");

  let studentState = null;
  let teacherState = { submissions: [] };
  if (activeUser?.role === "student") {
    const progressRows = await supabaseRequest("GET", "/rest/v1/student_progress", {
      query: { select: "*", student_id: `eq.${activeUser.id}` }
    });
    const progress = progressRows[0] || { approved: [], current_lesson: 0 };
    studentState = {
      progress: {
        approved: progress.approved || [],
        currentLesson: progress.current_lesson || 0
      },
      submissions: submissions.filter((submission) => submission.studentId === activeUser.id)
    };
  }
  if (activeUser?.role === "teacher") {
    const assignmentRows = await supabaseRequest("GET", "/rest/v1/teacher_students", {
      query: { select: "*", teacher_id: `eq.${activeUser.id}` }
    });
    const assignedIds = new Set(assignmentRows.map((row) => row.student_id));
    teacherState = {
      submissions: submissions.filter((submission) => assignedIds.has(submission.studentId)),
      assignedStudents: students.filter((student) => assignedIds.has(student.id)),
      availableStudents: students.filter((student) => !assignedIds.has(student.id))
    };
  }

  return {
    users,
    activeUser,
    studentCount: users.filter((user) => user.role === "student").length,
    studentState,
    teacherState
  };
}

async function getSupabaseAuthUser(request) {
  if (DEMO_MODE) {
    return null;
  }
  if (!EFFECTIVE_AUTH) return null;
  const token = getBearerToken(request);
  if (!token) return null;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      authorization: `Bearer ${token}`
    }
  });
  if (!response.ok) return null;
  return response.json();
}

async function resolveSupabaseActor(request, url, requiredRole = null) {
  let actorId = null;
  if (DEMO_MODE) {
    actorId = getDemoUserId(request, url);
    if (!actorId) return { error: { status: 400, message: "Falta userId en modo demo" } };
    if (!EFFECTIVE_SUPABASE) {
      const state = await loadState();
      const actor = state.users.find((user) => user.id === actorId);
      if (!actor) return { error: { status: 404, message: "Usuario demo no encontrado" } };
      if (requiredRole && actor.role !== requiredRole) {
        return { error: { status: 403, message: requiredRole === "teacher" ? "Solo un profesor puede realizar esta accion" : "Solo un alumno puede realizar esta accion" } };
      }
      return { actor };
    }
  } else {
    const authUser = await getSupabaseAuthUser(request);
    if (!authUser) return { error: { status: 401, message: "Sesion invalida o expirada" } };
    actorId = authUser.id;
  }

  const rows = await supabaseRequest("GET", "/rest/v1/profiles", {
    query: { select: "*", id: `eq.${actorId}` }
  });
  const actor = rows[0];
  if (!actor) return { error: { status: 404, message: "Usuario no encontrado" } };
  if (requiredRole && actor.role !== requiredRole) {
    return { error: { status: 403, message: requiredRole === "teacher" ? "Solo un profesor puede realizar esta accion" : "Solo un alumno puede realizar esta accion" } };
  }
  return { actor };
}

function formatSubmissionSummary(submission) {
  return {
    id: submission.id,
    studentId: submission.studentId || submission.student_id,
    studentName: submission.studentName || submission.student_name,
    lessonIndex: submission.lessonIndex ?? submission.lesson_index,
    lessonTitle: submission.lessonTitle || submission.lesson_title,
    scores: submission.scores,
    feedback: submission.feedback,
    analysis: submission.analysis,
    status: submission.status,
    teacherReply: submission.teacherReply || submission.teacher_reply || "",
    audioPath: submission.audioPath || submission.audio_path || null,
    createdAt: submission.createdAt || submission.created_at,
    updatedAt: submission.updatedAt || submission.updated_at || submission.createdAt || submission.created_at
  };
}

async function convertToWav(inputPath, outputPath) {
  await convertToWavCore(inputPath, outputPath, {
    preprocess: AUDIO_PREPROCESS_ENABLED,
    filter: AUDIO_ANALYSIS_FILTER
  });
}

function frequencyToPitch(frequency) {
  const midiFloat = 69 + 12 * Math.log2(frequency / 440);
  const midi = Math.round(midiFloat);
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const name = names[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return {
    note: `${name}${octave}`,
    midi,
    midiFloat,
    centsFromNearest: (midiFloat - midi) * 100
  };
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function noteToMidi(noteName) {
  if (!noteName || noteName === "X") return -1; 
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const match = String(noteName).trim().match(/^([A-G]#?)(\d)$/);
  if (!match) return null;
  const index = names.indexOf(match[1]);
  const octave = parseInt(match[2], 10);
  return (octave + 1) * 12 + index;
}

function bassWrittenNoteToSoundingMidi(noteName) {
  const midi = noteToMidi(noteName);
  return midi === -1 || midi === null ? midi : midi - 12;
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
  }[base];
  return (octave + 1) * 12 + pitchClass + (sharp ? 1 : 0);
}

function parseBassTabEvents(tab, lesson = {}) {
  const openStringMidi = { E: 40, A: 45, D: 50, G: 55 };
  const lines = String(tab || "")
    .split(/\r?\n/)
    .map((line) => {
      const match = line.match(/^\s*([EADG])\|(.+?)\|?\s*$/i);
      return match ? { string: match[1].toUpperCase(), body: match[2] } : null;
    })
    .filter(Boolean);
  if (!lines.length) return [];

  const events = [];
  for (const line of lines) {
    for (let column = 0; column < line.body.length; column += 1) {
      const char = line.body[column];
      if (/\d/.test(char)) {
        let rawFret = char;
        let cursor = column + 1;
        while (cursor < line.body.length && /\d/.test(line.body[cursor])) {
          rawFret += line.body[cursor];
          cursor += 1;
        }
        const fret = Number(rawFret);
        if (Number.isFinite(fret)) {
          const midi = openStringMidi[line.string] + fret;
          events.push({ column, note: noteNameForMidi(midi), midi, isGhost: false });
        }
        column = cursor - 1;
      } else if (char.toLowerCase() === "x") {
        events.push({ column, note: null, midi: null, isGhost: true });
      }
    }
  }
  if (!events.length) return [];

  const firstColumn = Math.min(...events.map((event) => event.column));
  const columnBeat = Number.isFinite(lesson.tabColumnBeat) ? lesson.tabColumnBeat : 0.25;
  const sorted = events.sort((a, b) => a.column - b.column || (a.midi ?? 999) - (b.midi ?? 999));
  const baseEvents = sorted.map((event, index) => ({
    note: event.note,
    midi: event.midi,
    index,
    isGhost: event.isGhost,
    expectedStart: Number(((event.column - firstColumn) * columnBeat).toFixed(3)),
    expectedDuration: 0
  }));

  for (let index = 0; index < baseEvents.length; index += 1) {
    const current = baseEvents[index];
    const next = baseEvents[index + 1];
    const gap = next ? Math.max(columnBeat, next.expectedStart - current.expectedStart) : Math.max(columnBeat, lesson.expectedDurationBeats || columnBeat * 3);
    current.expectedDuration = Number(Math.max(columnBeat * 0.75, gap * 0.82).toFixed(3));
  }

  const expectedCount = Number(lesson.expectedCount || 0);
  if (expectedCount > baseEvents.length && baseEvents.length > 0) {
    const patternLength = Math.max(
      ...baseEvents.map((event) => event.expectedStart + event.expectedDuration),
      columnBeat * 4
    );
    const repeats = Math.ceil(expectedCount / baseEvents.length);
    const repeated = [];
    for (let repeat = 0; repeat < repeats; repeat += 1) {
      for (const event of baseEvents) {
        if (repeated.length >= expectedCount) break;
        repeated.push({
          ...event,
          index: repeated.length,
          expectedStart: Number((event.expectedStart + repeat * patternLength).toFixed(3))
        });
      }
    }
    return repeated;
  }

  return baseEvents;
}

function noteNameForMidi(midi) {
  if (!Number.isFinite(midi)) return null;
  const rounded = Math.round(midi);
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  return `${names[((rounded % 12) + 12) % 12]}${Math.floor(rounded / 12) - 1}`;
}

function pitchClassDistance(a, b) {
  const raw = Math.abs((((a - b) % 12) + 12) % 12);
  return Math.min(raw, 12 - raw);
}

function comparisonPitch(actual, expectedMidi) {
  if (!actual || expectedMidi === null || expectedMidi === undefined) {
    return {
      midiFloat: actual?.midiFloat ?? actual?.midi ?? null,
      midi: actual?.midi ?? null,
      note: actual?.note || null,
      octaveCorrected: false
    };
  }
  const actualMidiFloat = actual.midiFloat ?? actual.midi;
  if (!Number.isFinite(actualMidiFloat)) {
    return {
      midiFloat: actual?.midi ?? null,
      midi: actual?.midi ?? null,
      note: actual?.note || null,
      octaveCorrected: false
    };
  }
  const candidates = [-24, -12, 0, 12, 24].map((shift) => actualMidiFloat + shift);
  const best = candidates
    .map((midiFloat) => ({ midiFloat, distance: Math.abs(midiFloat - expectedMidi) }))
    .sort((a, b) => a.distance - b.distance)[0];
  const originalPitchClassDistance = pitchClassDistance(Math.round(actualMidiFloat), expectedMidi);
  const octaveCorrected = best.distance <= 0.55 && Math.abs(best.midiFloat - actualMidiFloat) >= 11.5 && originalPitchClassDistance <= 1;
  const midiFloat = octaveCorrected ? best.midiFloat : actualMidiFloat;
  return {
    midiFloat,
    midi: Math.round(midiFloat),
    note: noteNameForMidi(midiFloat),
    octaveCorrected
  };
}

function noteReliability(note, beatDuration = 0.75) {
  const problems = [];
  const minimumUsefulDuration = Math.min(0.08, Math.max(0.045, beatDuration * 0.12));
  if (!note) problems.push("sin nota detectada");
  if (note && note.duration < minimumUsefulDuration) problems.push("duracion demasiado corta");
  if (note && note.samples < 4) problems.push("pocas muestras de pitch");
  if (note && Number.isFinite(note.confidence) && note.confidence < 0.58) problems.push("pitch poco consistente");
  if (note && Number.isFinite(note.stability) && note.stability > 80) problems.push("afinacion inestable");
  if (note?.requiresAttack && note.attackMatched === false) problems.push("sin ataque claro");
  return {
    reliable: problems.length === 0,
    problems
  };
}

function groupNotes(points) {
  return groupNotesCore(points, { frequencyToPitch });
}

function legacyGroupNotes(points) {
  return legacyGroupNotesCore(points, { frequencyToPitch });
}

function segmentNotesByOnsets(points, onsets, lesson = null) {
  return segmentNotesByOnsetsCore(points, onsets, {
    frequencyToPitch,
    beatDuration: lesson?.tempo ? 60 / lesson.tempo : 0.5
  });
}

function segmentNotesByExpectedGrid(lesson, points, onsets) {
  return segmentNotesByExpectedGridCore(lesson, points, onsets, {
    buildExpectedEvents,
    frequencyToPitch
  });
}

function chooseSegmentation(lesson, onsetNotes, gridNotes) {
  return chooseSegmentationCore(lesson, onsetNotes, gridNotes, { buildExpectedEvents });
}

function findBestPerformanceWindow(lesson, notes, audioStats = {}) {
  const expectedEvents = buildExpectedEvents(lesson, []);
  if (!notes.length || !expectedEvents.length) {
    return { notes, window: null };
  }
  const expectedSpan = Math.max(...expectedEvents.map((event) => event.expectedStart + event.expectedDuration));
  const duration = audioStats.durationSeconds || notes.at(-1)?.end || 0;
  const expectedCount = expectedEvents.length;
  if (duration <= expectedSpan + 2 && notes.length <= expectedCount * 1.8) {
    return { notes, window: null };
  }

  const beatDuration = 60 / lesson.tempo;
  const matchWindow = Math.max(0.18, Math.min(0.42, beatDuration * 0.5));
  let best = null;
  for (const candidate of notes) {
    const offset = candidate.start - expectedEvents[0].expectedStart;
    const windowStart = Math.max(0, offset - Math.min(0.12, beatDuration * 0.15));
    const windowEnd = offset + expectedSpan + Math.min(0.45, beatDuration * 0.5);
    const windowNotes = notes.filter((note) => note.start >= windowStart && note.start <= windowEnd);
    if (!windowNotes.length) continue;
    const used = new Set();
    let score = 0;
    for (const expected of expectedEvents) {
      const target = expected.expectedStart + offset;
      let bestMatch = null;
      for (let index = 0; index < windowNotes.length; index += 1) {
        if (used.has(index)) continue;
        const actual = windowNotes[index];
        const distance = Math.abs(actual.start - target);
        if (distance > matchWindow) continue;
        const expectedMidi = expected.midi;
        const pitchDistance = expectedMidi === null ? 0 : Math.abs((actual.midiFloat ?? actual.midi) - expectedMidi);
        const matchScore = 4 - distance / matchWindow - pitchDistance * 0.9;
        if (!bestMatch || matchScore > bestMatch.score) bestMatch = { index, actual, score: matchScore };
      }
      if (bestMatch) {
        used.add(bestMatch.index);
        score += Math.max(0.5, bestMatch.score);
      }
    }
    score -= Math.max(0, windowNotes.length - expectedCount) * 0.35;
    if (!best || score > best.score) {
      best = { score, notes: windowNotes, start: windowStart, end: windowEnd };
    }
  }

  const minimumUsefulScore = Math.max(1.5, expectedCount * 0.75);
  if (!best || best.score < minimumUsefulScore || best.notes.length >= notes.length) {
    return { notes, window: null };
  }
  return {
    notes: best.notes,
    window: {
      start: Number(best.start.toFixed(3)),
      end: Number(best.end.toFixed(3)),
      originalNoteCount: notes.length,
      selectedNoteCount: best.notes.length,
      score: Number(best.score.toFixed(2))
    }
  };
}

function estimateTempo(notes) {
  if (notes.length < 3) return null;
  const intervals = [];
  for (let index = 1; index < notes.length; index += 1) {
    const interval = notes[index].start - notes[index - 1].start;
    if (interval > 0.18 && interval < 2.5) intervals.push(interval);
  }
  if (!intervals.length) return null;
  return Math.round(60 / median(intervals));
}

function timingOffsetFor(expectedEvents, notes) {
  const count = Math.min(expectedEvents.length, notes.length, 6);
  if (!count) return 0;
  const offsets = [];
  for (let index = 0; index < count; index += 1) {
    offsets.push(notes[index].start - expectedEvents[index].expectedStart);
  }
  return median(offsets);
}

function buildExpectedEvents(lesson, detectedNotes) {
  if (Array.isArray(lesson.expectedPattern) && lesson.expectedPattern.length) {
    return lesson.expectedPattern
      .filter((event) => event?.note && event.note !== "X")
      .map((event, index) => ({
      note: event.note === "X" ? null : (event.note || null),
      midi: event.note === "X" ? null : midiForNoteName(event.note || null),
      index,
      isGhost: event.isGhost || event.note === "X",
      expectedSource: "manual-pattern",
      expectedStart: Number(((event.startBeat || 0) * (60 / lesson.tempo)).toFixed(3)),
      expectedDuration: Number((((event.durationBeats || 0.85)) * (60 / lesson.tempo)).toFixed(3))
    }));
  }
  const tabEvents = parseBassTabEvents(lesson.tab, lesson);
  if (tabEvents.length) {
    return tabEvents
      .filter((event) => !event.isGhost)
      .map((event, index) => ({
        note: event.note,
        midi: event.midi,
        index,
        isGhost: false,
        expectedSource: "lesson-tab-fallback",
        expectedStart: Number((event.expectedStart * (60 / lesson.tempo)).toFixed(3)),
        expectedDuration: Number((Math.max(0.12, event.expectedDuration) * (60 / lesson.tempo)).toFixed(3))
      }));
  }
  const stepBeats = lesson.expectedStepBeats || 1;
  const durationBeats = lesson.expectedDurationBeats || Math.max(0.2, stepBeats * 0.85);
  if (lesson.expectedNotes.length) {
    const repeatedPattern = lesson.expectedNotes.length === 1;
    const count = repeatedPattern ? Math.max(lesson.expectedCount || 1, 1) : lesson.expectedNotes.length;
    return Array.from({ length: count }, (_, index) => ({
      note: repeatedPattern ? lesson.expectedNotes[0] : lesson.expectedNotes[index],
      midi: midiForNoteName(repeatedPattern ? lesson.expectedNotes[0] : lesson.expectedNotes[index]),
      index,
      expectedSource: "expected-notes",
      expectedStart: Number((index * stepBeats * (60 / lesson.tempo)).toFixed(3)),
      expectedDuration: Number((durationBeats * (60 / lesson.tempo)).toFixed(3))
    }));
  }
  return detectedNotes.map((note, index) => ({
    note: null,
    midi: null,
    index,
    expectedSource: "detected-notes",
    expectedStart: Number((index * stepBeats * (60 / lesson.tempo)).toFixed(3)),
    expectedDuration: Number((durationBeats * (60 / lesson.tempo)).toFixed(3))
  }));
}

function alignmentPitchCost(expected, actual) {
  if (!actual || expected.midi === null || expected.midi === undefined) return 0;
  const comparablePitch = comparisonPitch(actual, expected.midi);
  if (!Number.isFinite(comparablePitch.midiFloat)) return 4;
  const semitoneDistance = Math.abs(comparablePitch.midiFloat - expected.midi);
  const octavePenalty = comparablePitch.octaveCorrected ? 0.35 : 0;
  return Math.min(4, semitoneDistance) + octavePenalty;
}

function notePairStatus({ actual, expected, reliability, comparablePitch, centsError }) {
  if (!actual) return "missing";
  if (expected.isGhost) return reliability.reliable ? "ghost" : "unclear";
  if (!expected.note) return reliability.reliable ? "detected" : "unclear";
  if (!Number.isFinite(centsError)) return "wrong";
  if (Math.abs(centsError) > 50) return "wrong";
  if (comparablePitch.octaveCorrected) return "octave";
  if (!reliability.reliable) return "unclear";
  if (Math.abs(centsError) <= 50) return comparablePitch.octaveCorrected ? "octave" : "correct";
  return "wrong";
}

function compareWithReference(lesson, notes) {
  const expectedEvents = buildExpectedEvents(lesson, notes);
  const beatDuration = 60 / lesson.tempo;
  const timingOffset = timingOffsetFor(expectedEvents, notes);
  const referenceCount = expectedEvents.length;
  const actualCount = notes.length;

  if (!referenceCount) {
    return {
      expectedEvents,
      pairs: [],
      timingOffsetMs: Math.round(timingOffset * 1000),
      missingNotes: 0,
      extraNotes: actualCount,
      unmatchedActualIndexes: notes.map((_, index) => index),
      extraEvents: notes.map((note, index) => ({ index, note })),
      alignmentCost: 0,
      alignmentMethod: "reference-dtw"
    };
  }

  const missingCost = 2.8;
  const extraCost = 1.35;
  const maxWarpSeconds = Math.max(0.7, beatDuration * 1.35);
  const dp = Array.from({ length: referenceCount + 1 }, () => new Array(actualCount + 1).fill(Infinity));
  const back = Array.from({ length: referenceCount + 1 }, () => new Array(actualCount + 1).fill(null));
  dp[0][0] = 0;

  for (let refIndex = 1; refIndex <= referenceCount; refIndex += 1) {
    dp[refIndex][0] = dp[refIndex - 1][0] + missingCost;
    back[refIndex][0] = "missing";
  }
  for (let actualIndex = 1; actualIndex <= actualCount; actualIndex += 1) {
    dp[0][actualIndex] = dp[0][actualIndex - 1] + extraCost;
    back[0][actualIndex] = "extra";
  }

  function localMatchCost(refIndex, actualIndex) {
    const expected = expectedEvents[refIndex];
    const actual = notes[actualIndex];
    const adjustedStart = expected.expectedStart + timingOffset;
    const onsetDistance = Math.abs(actual.start - adjustedStart);
    const timeCost = Math.min(4.5, onsetDistance / Math.max(0.16, beatDuration * 0.55));
    const warpPenalty = onsetDistance > maxWarpSeconds ? (onsetDistance - maxWarpSeconds) / beatDuration * 3 : 0;
    const pitchCost = alignmentPitchCost(expected, actual) * 0.85;
    const indexCost = Math.abs(refIndex - actualIndex) * 0.05;
    const reliability = noteReliability(actual, beatDuration);
    const reliabilityCost = reliability.reliable ? 0 : 0.45;
    return timeCost + warpPenalty + pitchCost + indexCost + reliabilityCost;
  }

  for (let refIndex = 1; refIndex <= referenceCount; refIndex += 1) {
    for (let actualIndex = 1; actualIndex <= actualCount; actualIndex += 1) {
      const matchCost = dp[refIndex - 1][actualIndex - 1] + localMatchCost(refIndex - 1, actualIndex - 1);
      const omitCost = dp[refIndex - 1][actualIndex] + missingCost;
      const insertCost = dp[refIndex][actualIndex - 1] + extraCost;
      const bestCost = Math.min(matchCost, omitCost, insertCost);
      dp[refIndex][actualIndex] = bestCost;
      if (bestCost === matchCost) back[refIndex][actualIndex] = "match";
      else if (bestCost === omitCost) back[refIndex][actualIndex] = "missing";
      else back[refIndex][actualIndex] = "extra";
    }
  }

  const matchedActualByExpected = new Map();
  const omittedExpectedIndexes = new Set();
  const extraActualIndexes = new Set();
  let refCursor = referenceCount;
  let actualCursor = actualCount;
  while (refCursor > 0 || actualCursor > 0) {
    const operation = back[refCursor][actualCursor];
    if (operation === "match") {
      matchedActualByExpected.set(refCursor - 1, actualCursor - 1);
      refCursor -= 1;
      actualCursor -= 1;
    } else if (operation === "missing") {
      omittedExpectedIndexes.add(refCursor - 1);
      refCursor -= 1;
    } else if (operation === "extra") {
      extraActualIndexes.add(actualCursor - 1);
      actualCursor -= 1;
    } else {
      break;
    }
  }

  const matchedActualIndexes = new Set([...matchedActualByExpected.values()]);
  for (let actualIndex = 0; actualIndex < actualCount; actualIndex += 1) {
    if (!matchedActualIndexes.has(actualIndex)) extraActualIndexes.add(actualIndex);
  }

  const pairs = expectedEvents.map((expected, index) => {
    const actualIndex = matchedActualByExpected.has(index) ? matchedActualByExpected.get(index) : null;
    const actual = actualIndex !== null ? notes[actualIndex] : null;
    const adjustedStart = expected.expectedStart + timingOffset;
    const reliability = actual ? noteReliability(actual, beatDuration) : { reliable: false, problems: ["sin nota detectada"] };
    const comparablePitch = comparisonPitch(actual, expected.midi);
    const centsError = actual && expected.midi !== null
      ? Number(((comparablePitch.midiFloat - expected.midi) * 100).toFixed(1))
      : null;
    const onsetErrorMs = actual ? Math.round(((actual.start - adjustedStart) * 1000)) : null;
    const durationErrorMs = actual ? Math.round((actual.duration - expected.expectedDuration) * 1000) : null;
    const status = notePairStatus({ actual, expected, reliability, comparablePitch, centsError });
    const pitchWithinTolerance = expected.note && Number.isFinite(centsError) && Math.abs(centsError) <= 50;
    const noteCorrect = actual
      ? (expected.note ? pitchWithinTolerance : reliability.reliable)
      : false;
    return {
      index,
      actualIndex,
      expectedNote: expected.note,
      expectedIsGhost: Boolean(expected.isGhost),
      expectedSource: expected.expectedSource || "unknown",
      detectedNote: actual?.note || null,
      comparedNote: comparablePitch.note,
      octaveCorrected: comparablePitch.octaveCorrected,
      status,
      centsError,
      intonationCents: actual ? actual.cents ?? null : null,
      pitchStabilityCents: actual ? actual.stability ?? null : null,
      pitchConfidence: actual ? actual.confidence ?? null : null,
      reliable: reliability.reliable,
      reliabilityProblems: reliability.problems,
      onsetErrorMs,
      durationErrorMs,
      expectedStartMs: Math.round(adjustedStart * 1000),
      rawExpectedStartMs: Math.round(expected.expectedStart * 1000),
      expectedDurationMs: Math.round(expected.expectedDuration * 1000),
      noteCorrect
    };
  });

  const unmatchedActualIndexes = notes.map((_, index) => index).filter((index) => !matchedActualIndexes.has(index));
  return {
    expectedEvents,
    pairs,
    timingOffsetMs: Math.round(timingOffset * 1000),
    missingNotes: pairs.filter((pair) => !pair.detectedNote).length,
    extraNotes: unmatchedActualIndexes.length,
    unmatchedActualIndexes,
    omittedEvents: [...omittedExpectedIndexes].sort((a, b) => a - b).map((index) => expectedEvents[index]),
    extraEvents: unmatchedActualIndexes.map((index) => ({ index, note: notes[index] })),
    alignmentCost: Number((dp[referenceCount][actualCount] || 0).toFixed(3)),
    alignmentMethod: "reference-dtw"
  };
}

function compareToLesson(lesson, notes) {
  return compareWithReference(lesson, notes);
}

function scoreAnalysis(lesson, notes, points, onsets = [], audioStats = {}, robustComparison = null) {
  return scoreAnalysisCore(lesson, notes, points, onsets, audioStats, robustComparison, {
    compareToLesson,
    estimateTempo
  });
}

async function generateGroqFeedback(lesson, analysis, history = []) {
  const context = buildFeedbackContext(lesson, analysis, history);
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        temperature: 0.2,
        messages: [
          { 
            role: "system", 
            content: "Sos un profesor experto de bajo eléctrico (tono docente, cálido, socrático). Seguí el método 'Sándwich': empezá con un logro real, seguí con 1-2 errores técnicos específicos (citando notas/compases si podés) y terminá con una acción correctiva concreta basada en el desarrollo de la clase. Usá solo las métricas y el contexto recomendado. No incluyas HTML, markdown ni métricas inventadas." 
          },
          { 
            role: "user", 
            content: JSON.stringify({ 
              pedagogicalContext: {
                goal: lesson.goal,
                focus: lesson.focus,
                targetMistakes: lesson.development?.mistakes || [],
                targetCriteria: lesson.development?.criteria || []
              },
              analysis: { 
                scores: analysis.scores, 
                metrics: analysis.metrics, 
                issues: analysis.issues,
                details: analysis.robustComparison.pairs.slice(0, 24).map((p, i) => ({
                  n: i + 1,
                  expected: p.expectedNote,
                  detected: p.detectedNote,
                  status: p.correct ? "OK" : (p.detectedNote ? "Incorrecta" : "Omitida")
                })),
                extraNotes: analysis.robustComparison.metrics.extraNotes
              }, 
              recommendedContext: context 
            }) 
          }
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "bass_feedback",
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                average: { type: "number" },
                level: { type: "string" },
                positive: { type: "string" },
                mainProblem: { type: "string" },
                evidence: { type: "string" },
                correction: { type: "string" },
                nextStep: { type: "string" },
                teacherEscalation: { type: "boolean" }
              },
              required: ["average", "level", "positive", "mainProblem", "evidence", "correction", "nextStep", "teacherEscalation"]
            }
          }
        }
      })
    });
    if (!response.ok) throw new Error(await response.text());
    const data = await response.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");
    const feedbackContext = {
      ...context,
      average: Math.round(clamp(Number(parsed.average) || context.average, 0, 100)),
      level: parsed.level || context.level,
      positive: parsed.positive || context.positive,
      mainProblem: parsed.mainProblem || context.mainProblem,
      evidence: parsed.evidence || context.evidence,
      correction: parsed.correction || context.correction,
      nextStep: parsed.nextStep || context.nextStep,
      teacherEscalation: Boolean(parsed.teacherEscalation || context.teacherEscalation)
    };
    return {
      average: feedbackContext.average,
      text: buildFeedbackText(feedbackContext),
      source: "groq",
      teacherEscalation: feedbackContext.teacherEscalation
    };
  } catch (error) {
    const fallback = process.env.OPENAI_API_KEY ? await generateOpenAIFeedback(lesson, analysis, history) : localFeedback(lesson, analysis, history);
    fallback.text += `<br><strong>Nota:</strong> Groq no respondio, se uso ${fallback.source === "openai" ? "OpenAI" : "feedback local"}.`;
    return fallback;
  }
}

async function generateOpenAIFeedback(lesson, analysis, history = []) {
  const context = buildFeedbackContext(lesson, analysis, history);
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        input: [
          { 
            role: "system", 
            content: "Sos un profesor experto de bajo eléctrico (tono docente, cálido, socrático). Seguí el método 'Sándwich': empezá con un logro real, seguí con 1-2 errores técnicos específicos y terminá con una acción correctiva concreta. Usá solo las métricas y el contexto recomendado." 
          },
          { 
            role: "user", 
            content: JSON.stringify({ 
              lesson: {
                title: lesson.title,
                goal: lesson.goal,
                mistakes: lesson.development?.mistakes,
                criteria: lesson.development?.criteria
              }, 
              analysis, 
              recommendedContext: context 
            }) 
          }
        ],
        text: {
          format: {
            type: "json_schema",
            name: "bass_feedback",
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                average: { type: "number" },
                level: { type: "string" },
                positive: { type: "string" },
                mainProblem: { type: "string" },
                evidence: { type: "string" },
                correction: { type: "string" },
                nextStep: { type: "string" },
                teacherEscalation: { type: "boolean" }
              },
              required: ["average", "level", "positive", "mainProblem", "evidence", "correction", "nextStep", "teacherEscalation"]
            }
          }
        }
      })
    });
    if (!response.ok) throw new Error(await response.text());
    const data = await response.json();
    const parsed = JSON.parse(data.output_text);
    const feedbackContext = {
      ...context,
      average: Math.round(clamp(Number(parsed.average) || context.average, 0, 100)),
      level: parsed.level || context.level,
      positive: parsed.positive || context.positive,
      mainProblem: parsed.mainProblem || context.mainProblem,
      evidence: parsed.evidence || context.evidence,
      correction: parsed.correction || context.correction,
      nextStep: parsed.nextStep || context.nextStep,
      teacherEscalation: Boolean(parsed.teacherEscalation || context.teacherEscalation)
    };
    return {
      average: feedbackContext.average,
      text: buildFeedbackText(feedbackContext),
      source: "openai",
      teacherEscalation: feedbackContext.teacherEscalation
    };
  } catch {
    const fallback = localFeedback(lesson, analysis, history);
    fallback.text += `<br><strong>Nota:</strong> OpenAI no respondio, se uso feedback local.`;
    return fallback;
  }
}

async function generateFeedback(lesson, analysis, history = []) {
  if (process.env.GROQ_API_KEY) return generateGroqFeedback(lesson, analysis, history);
  if (process.env.OPENAI_API_KEY) return generateOpenAIFeedback(lesson, analysis, history);
  return localFeedback(lesson, analysis, history);
}

async function handleAnalyze(request, response, url) {
  let actor = null;
  if (EFFECTIVE_AUTH || DEMO_MODE) {
    const resolved = await resolveSupabaseActor(request, url, "student");
    if (resolved.error) {
      sendJson(response, resolved.error.status, { error: resolved.error.message });
      return;
    }
    actor = resolved.actor;
  }
  const contentType = request.headers["content-type"] || "";
  if (!contentType.startsWith("audio/")) {
    sendJson(response, 415, { error: "Subi un archivo de audio" });
    return;
  }
  const lessonIndex = Math.max(0, Math.min(lessons.length - 1, Number(url.searchParams.get("lesson") || 0)));
  const lesson = lessons[lessonIndex];
  const clientTakeId = String(request.headers["x-take-id"] || url.searchParams.get("takeId") || "").slice(0, 80);
  const uploadId = randomUUID();
  const extension = normalizeSubmissionAudioExtension(contentType);
  const inputPath = join(UPLOAD_DIR, `${uploadId}${extension}`);
  const wavPath = join(UPLOAD_DIR, `${uploadId}.analysis.wav`);
  const body = await readRequestBody(request);
  await writeFile(inputPath, body);
  const audioPath = await persistAnalyzedAudio({ actor, uploadId, extension, body, contentType });
  await convertToWav(inputPath, wavPath);
  const audioStats = await detectAudioStats(inputPath);
  const points = await detectPitch(wavPath);
  if (!points.length) {
    const noSignalMessage = audioStats.meanVolumeDb !== null && audioStats.meanVolumeDb < -40
      ? "No se detectó actividad. El volumen del micrófono es demasiado bajo."
      : "No se detectaron notas en la grabación. Revisá la conexión del bajo y el volumen.";
    const noSignalAnalysis = {
      error: "no_signal",
      audioStats,
      metrics: { audio: audioStats, completion: 0, coverage: 0 },
      issues: [noSignalMessage]
    };
    const noSignalFeedback = {
      average: 0,
      source: "local",
      teacherEscalation: false,
      text: noSignalMessage
    };
    if (EFFECTIVE_SUPABASE) {
      await Promise.all([
        unlink(inputPath).catch(() => {}),
        unlink(wavPath).catch(() => {})
      ]);
    } else {
      await unlink(wavPath).catch(() => {});
    }
    sendJson(response, 200, {
      lessonIndex,
      scores: { Tiempo: 0, Notas: 0, Duracion: 0, Limpieza: 0, Consistencia: 0, Groove: 0 },
      feedback: noSignalFeedback,
      analysis: noSignalAnalysis,
      audioPath
    });
    return;
  }
  const onsets = await detectOnsets(wavPath);
  const onsetNotes = segmentNotesByOnsets(points, onsets, lesson);
  const gridNotes = segmentNotesByExpectedGrid(lesson, points, onsets);
  const { notes: segmentedNotes, method: segmentationMethod } = chooseSegmentation(lesson, onsetNotes, gridNotes);

  // --- NUEVA LÓGICA DE COMPARACIÓN ROBUSTA (SOBRE TOMA COMPLETA) ---
  const referenceEvents = buildExpectedEvents(lesson).map((event) => ({
    pitch: event.isGhost ? -1 : bassWrittenNoteToSoundingMidi(event.note),
    acceptedPitches: event.isGhost
      ? [-1]
      : [
          bassWrittenNoteToSoundingMidi(event.note),
          noteToMidi(event.note),
          event.midi
        ].filter(Number.isFinite),
    noteName: event.note,
    onset: event.expectedStart * 1000,
    duration: event.expectedDuration * 1000
  }));

  // USAMOS segmentedNotes (toda la toma) para el DTW
  const studentEvents = segmentedNotes.map(n => ({
    pitch: n.midi,
    noteName: n.note,
    onset: n.start * 1000,
    duration: n.duration * 1000,
    confidence: n.confidence,
    samples: n.samples,
    stability: n.stability
  }));

  const robustComparison = compareWithBestReferenceWindow(referenceEvents, studentEvents);
  const robustWindowStart = robustComparison.metrics?.selectedWindowStartMs;
  const robustWindowEnd = robustComparison.metrics?.selectedWindowEndMs;
  const scoringNotes = Number.isFinite(robustWindowStart) && Number.isFinite(robustWindowEnd)
    ? segmentedNotes.filter((note) => note.start * 1000 >= robustWindowStart - 80 && note.start * 1000 <= robustWindowEnd + 80)
    : segmentedNotes;

  const analysis = {
    ...scoreAnalysis(lesson, scoringNotes, points, onsets, audioStats, robustComparison),
    lessonTempo: lesson.tempo,
    clientTakeId,
    notes: scoringNotes.slice(0, 80),
    sampleCount: points.length,
    comparison: robustComparison,
    robustComparison
  };

  analysis.scores.Notas = Math.round(robustComparison.metrics.accuracy * 100);
  analysis.metrics.coverage = Number((robustComparison.metrics.coverage || 0).toFixed(3));
  analysis.metrics.completion = Math.round((robustComparison.metrics.coverage || 0) * 100);
  analysis.metrics.extraNotes = robustComparison.metrics.extraNotes;
  analysis.metrics.windowApplied = Boolean(robustComparison.metrics.windowApplied);
  analysis.metrics.evaluatedDurationSec = Number.isFinite(robustWindowStart) && Number.isFinite(robustWindowEnd)
    ? Number(((robustWindowEnd - robustWindowStart) / 1000).toFixed(3))
    : Number((audioStats.durationSeconds || 0).toFixed(3));

  analysis.metrics.clientTakeId = clientTakeId;
  analysis.metrics.segmentation = segmentationMethod;
  analysis.metrics.onsetNoteCount = onsetNotes.length;
  analysis.metrics.gridNoteCount = gridNotes.length;

  // --- RECUPERAR HISTORIAL PARA TENDENCIAS ---
  let history = [];
  if (actor) {
    if (EFFECTIVE_SUPABASE) {
      try {
        const rows = await supabaseRequest("GET", "/rest/v1/submissions", {
          query: {
            student_id: `eq.${actor.id}`,
            lesson_index: `eq.${lessonIndex}`,
            select: "scores,created_at",
            order: "created_at.desc",
            limit: "5"
          }
        });
        history = Array.isArray(rows) ? rows : [];
      } catch (err) {
        console.error("Error recuperando historial Supabase:", err);
      }
    } else if (DEMO_MODE) {
      history = (appState.submissions || [])
        .filter(s => s.studentId === actor.id && s.lessonIndex === lessonIndex)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    }
  }

  const feedback = await generateFeedback(lesson, analysis, history);
  if (EFFECTIVE_SUPABASE) {
    await Promise.all([
      unlink(inputPath).catch(() => {}),
      unlink(wavPath).catch(() => {})
    ]);
  } else {
    await unlink(wavPath).catch(() => {});
  }
  sendJson(response, 200, { lessonIndex, scores: analysis.scores, feedback, analysis, audioPath });
}

async function handleConfig(response) {
  sendJson(response, 200, {
    useSupabase: EFFECTIVE_SUPABASE,
    authEnabled: EFFECTIVE_AUTH,
    demoMode: DEMO_MODE,
    supabaseUrl: EFFECTIVE_AUTH ? SUPABASE_URL : "",
    supabaseAnonKey: EFFECTIVE_AUTH ? SUPABASE_ANON_KEY : ""
  });
}

async function handleEnsureProfile(request, response) {
  if (DEMO_MODE) {
    sendJson(response, 200, { profile: null });
    return;
  }
  if (!EFFECTIVE_AUTH) {
    sendJson(response, 400, { error: "Supabase Auth no esta configurado" });
    return;
  }
  const authUser = await getSupabaseAuthUser(request);
  if (!authUser) {
    sendJson(response, 401, { error: "Sesion invalida o expirada" });
    return;
  }
  const body = await readJsonBody(request);
  const existingRows = await supabaseRequest("GET", "/rest/v1/profiles", {
    query: { select: "*", id: `eq.${authUser.id}` }
  });
  const shouldBeTeacher = authUser.email && TEACHER_EMAILS.has(String(authUser.email).toLowerCase());
  if (existingRows[0]) {
    const existing = existingRows[0];
    if (shouldBeTeacher && existing.role !== "teacher") {
      const updatedRows = await supabaseRequest("PATCH", "/rest/v1/profiles", {
        headers: { "content-type": "application/json", Prefer: "return=representation" },
        query: { id: `eq.${authUser.id}` },
        body: JSON.stringify({ role: "teacher" })
      });
      sendJson(response, 200, { profile: updatedRows[0] });
      return;
    }
    sendJson(response, 200, { profile: existing });
    return;
  }
  const profile = {
    id: authUser.id,
    email: authUser.email || null,
    name: String(body.name || authUser.user_metadata?.name || authUser.email?.split("@")[0] || "Alumno").trim(),
    role: shouldBeTeacher ? "teacher" : "student",
    created_at: new Date().toISOString()
  };
  const rows = await supabaseRequest("POST", "/rest/v1/profiles", {
    headers: { "content-type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify(profile)
  });
  await supabaseRequest("POST", "/rest/v1/student_progress", {
    headers: { "content-type": "application/json", Prefer: "return=representation,resolution=merge-duplicates" },
    query: { on_conflict: "student_id" },
    body: JSON.stringify({
      student_id: authUser.id,
      approved: [],
      current_lesson: 0,
      updated_at: new Date().toISOString()
    })
  });
  sendJson(response, 201, { profile: rows[0] });
}

async function handleBootstrap(request, response, url) {
  if (EFFECTIVE_SUPABASE) {
    if (!EFFECTIVE_AUTH && !DEMO_MODE) {
      sendJson(response, 400, { error: "Falta SUPABASE_ANON_KEY para autenticacion" });
      return;
    }
    const resolved = await resolveSupabaseActor(request, url);
    if (resolved.error) {
      sendJson(response, resolved.error.status, { error: resolved.error.message });
      return;
    }
    const data = await loadSupabaseBootstrap(resolved.actor.id);
    sendJson(response, 200, data);
    return;
  }
  const state = await loadState();
  if (DEMO_MODE) {
    const activeUserId = url.searchParams.get("userId") || "";
    if (!activeUserId) {
      sendJson(response, 200, {
        users: state.users,
        activeUser: null,
        studentCount: getStudentIds(state).length,
        studentState: null,
        teacherState: {
          submissions: [],
          assignedStudents: [],
          availableStudents: []
        }
      });
      return;
    }
  }
  const fallbackUser = state.users.find((user) => user.role === "student") || state.users[0];
  const activeUserId = url.searchParams.get("userId") || fallbackUser?.id;
  sendJson(response, 200, buildBootstrap(state, activeUserId));
}

async function handleCreateUser(request, response) {
  if (EFFECTIVE_SUPABASE) {
    sendJson(response, 403, { error: "La creacion directa de usuarios esta deshabilitada en modo Supabase. Usa /api/teacher/create-student con un profesor autenticado." });
    return;
  }
  const state = await loadState();
  const body = await readJsonBody(request);
  const name = String(body.name || "").trim();
  const role = body.role === "teacher" ? "teacher" : "student";
  if (!name) {
    sendJson(response, 400, { error: "Falta el nombre del usuario" });
    return;
  }
  const user = { id: randomUUID(), name, role, createdAt: new Date().toISOString() };
  state.users.push(user);
  if (role === "student") {
    state.progress[user.id] = { approved: [], currentLesson: 0 };
  }
  await saveState(state);
  sendJson(response, 201, { user, bootstrap: buildBootstrap(state, user.id) });
}

async function handleUpdateProgress(request, response) {
  if (EFFECTIVE_SUPABASE) {
    const url = new URL(request.url, `http://127.0.0.1:${PORT}`);
    const resolved = await resolveSupabaseActor(request, url, "student");
    if (resolved.error) {
      sendJson(response, resolved.error.status, { error: resolved.error.message });
      return;
    }
    const body = await readJsonBody(request);
    const userId = resolved.actor.id;
    await supabaseRequest("POST", "/rest/v1/student_progress", {
      headers: { "content-type": "application/json", Prefer: "return=representation,resolution=merge-duplicates" },
      query: { on_conflict: "student_id" },
      body: JSON.stringify({
        student_id: userId,
        approved: Array.isArray(body.approved) ? body.approved.map(Number).filter(Number.isFinite) : [],
        current_lesson: Number.isFinite(Number(body.currentLesson)) ? Number(body.currentLesson) : 0,
        updated_at: new Date().toISOString()
      })
    });
    sendJson(response, 200, { progress: { approved: body.approved || [], currentLesson: Number(body.currentLesson || 0) } });
    return;
  }
  const state = await loadState();
  const body = await readJsonBody(request);
  const userId = String(body.userId || "");
  const user = state.users.find((item) => item.id === userId && item.role === "student");
  if (!user) {
    sendJson(response, 404, { error: "Alumno no encontrado" });
    return;
  }
  state.progress[userId] = {
    approved: Array.isArray(body.approved) ? body.approved.map(Number).filter(Number.isFinite) : [],
    currentLesson: Number.isFinite(Number(body.currentLesson)) ? Number(body.currentLesson) : 0
  };
  await saveState(state);
  sendJson(response, 200, { progress: state.progress[userId] });
}

async function handleCreateSubmission(request, response) {
  if (EFFECTIVE_SUPABASE) {
    const url = new URL(request.url, `http://127.0.0.1:${PORT}`);
    const resolved = await resolveSupabaseActor(request, url, "student");
    if (resolved.error) {
      sendJson(response, resolved.error.status, { error: resolved.error.message });
      return;
    }
    const body = await readJsonBody(request);
    const studentRows = await supabaseRequest("GET", "/rest/v1/profiles", {
      query: { select: "*", id: `eq.${resolved.actor.id}` }
    });
    const student = studentRows[0];
    if (!student || student.role !== "student") {
      sendJson(response, 404, { error: "Alumno no encontrado" });
      return;
    }
    const submission = {
      id: randomUUID(),
      student_id: student.id,
      student_name: student.name,
      lesson_index: Number(body.lessonIndex || 0),
      lesson_title: body.lessonTitle || `Clase ${Number(body.lessonIndex || 0) + 1}`,
      scores: body.scores || {},
      feedback: body.feedback || {},
      analysis: body.analysis || {},
      status: "En revision",
      teacher_reply: "",
      audio_path: canUseSubmittedAudioPath(body.audioPath, student.id),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const rows = await supabaseRequest("POST", "/rest/v1/submissions", {
      headers: { "content-type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify(submission)
    });
    sendJson(response, 201, { submission: formatSubmissionSummary(rows[0]) });
    return;
  }
  const state = await loadState();
  const body = await readJsonBody(request);
  const student = state.users.find((user) => user.id === body.studentId && user.role === "student");
  if (!student) {
    sendJson(response, 404, { error: "Alumno no encontrado" });
    return;
  }
  const submission = {
    id: randomUUID(),
    studentId: student.id,
    studentName: student.name,
    lessonIndex: Number(body.lessonIndex || 0),
    lessonTitle: body.lessonTitle || `Clase ${Number(body.lessonIndex || 0) + 1}`,
    scores: body.scores || {},
    feedback: body.feedback || {},
    analysis: body.analysis || {},
    status: "En revision",
    teacherReply: "",
    audioPath: canUseSubmittedAudioPath(body.audioPath, student.id),
    createdAt: new Date().toLocaleString("es-AR"),
    updatedAt: new Date().toLocaleString("es-AR")
  };
  state.submissions.unshift(submission);
  await saveState(state);
  sendJson(response, 201, { submission: formatSubmissionSummary(submission) });
}

async function findSubmissionForAudio(request, url, id) {
  if (EFFECTIVE_SUPABASE) {
    const resolved = await resolveSupabaseActor(request, url);
    if (resolved.error) return { error: resolved.error };
    const rows = await supabaseRequest("GET", "/rest/v1/submissions", {
      query: { select: "*", id: `eq.${id}` }
    });
    const submission = rows[0];
    if (!submission) return { error: { status: 404, message: "Entrega no encontrada" } };
    const actor = resolved.actor;
    if (actor.role === "student" && submission.student_id !== actor.id) {
      return { error: { status: 403, message: "No podes escuchar una entrega de otro alumno" } };
    }
    if (actor.role === "teacher") {
      const assignmentRows = await supabaseRequest("GET", "/rest/v1/teacher_students", {
        query: { select: "*", teacher_id: `eq.${actor.id}`, student_id: `eq.${submission.student_id}` }
      });
      if (!assignmentRows.length) {
        return { error: { status: 403, message: "No podes escuchar entregas de alumnos no asignados" } };
      }
    }
    return { submission: formatSubmissionSummary(submission) };
  }

  const state = await loadState();
  const submission = state.submissions.find((item) => item.id === id);
  if (!submission) return { error: { status: 404, message: "Entrega no encontrada" } };
  if (DEMO_MODE) {
    const actorId = getDemoUserId(request, url);
    const actor = state.users.find((user) => user.id === actorId);
    if (!actor) return { error: { status: 404, message: "Usuario demo no encontrado" } };
    if (actor.role === "student" && submission.studentId !== actor.id) {
      return { error: { status: 403, message: "No podes escuchar una entrega de otro alumno" } };
    }
  }
  return { submission: formatSubmissionSummary(submission) };
}

async function handleSubmissionAudio(request, response, url, id) {
  const result = await findSubmissionForAudio(request, url, id);
  if (result.error) {
    sendJson(response, result.error.status, { error: result.error.message });
    return;
  }
  const audioPath = result.submission.audioPath;
  if (!audioPath) {
    sendJson(response, 404, { error: "La entrega no tiene audio asociado" });
    return;
  }

  if (EFFECTIVE_SUPABASE) {
    const content = await downloadSupabaseStorageObject(SUPABASE_AUDIO_BUCKET, audioPath);
    response.writeHead(200, {
      "content-type": audioContentTypeFromPath(audioPath),
      "cache-control": "private, no-store",
      "content-disposition": `inline; filename="${basename(audioPath).replaceAll('"', "")}"`
    });
    response.end(content);
    return;
  }

  const filePath = resolveLocalSubmissionAudioPath(audioPath);
  if (!filePath) {
    sendJson(response, 403, { error: "Ruta de audio invalida" });
    return;
  }
  try {
    const content = await readFile(filePath);
    response.writeHead(200, {
      "content-type": audioContentTypeFromPath(filePath),
      "cache-control": "private, no-store",
      "content-disposition": `inline; filename="${basename(filePath).replaceAll('"', "")}"`
    });
    response.end(content);
  } catch {
    sendJson(response, 404, { error: "Audio no encontrado" });
  }
}

async function handleAssignStudent(request, response) {
  if (!EFFECTIVE_SUPABASE) {
    const state = await loadState();
    const body = await readJsonBody(request);
    const teacherId = String(body.teacherId || "");
    const teacher = state.users.find((user) => user.id === teacherId && user.role === "teacher");
    if (!teacher) {
      sendJson(response, 403, { error: "Solo un profesor demo puede asignar alumnos" });
      return;
    }
    sendJson(response, 200, { bootstrap: buildBootstrap(state, teacher.id) });
    return;
  }
  const url = new URL(request.url, `http://127.0.0.1:${PORT}`);
  const resolved = await resolveSupabaseActor(request, url, "teacher");
  if (resolved.error) {
    sendJson(response, resolved.error.status, { error: resolved.error.message });
    return;
  }
  const teacher = resolved.actor;
  const body = await readJsonBody(request);
  const studentId = String(body.studentId || "");
  const studentRows = await supabaseRequest("GET", "/rest/v1/profiles", {
    query: { select: "*", id: `eq.${studentId}` }
  });
  const student = studentRows[0];
  if (!student || student.role !== "student") {
    sendJson(response, 404, { error: "Alumno no encontrado" });
    return;
  }
  await supabaseRequest("POST", "/rest/v1/teacher_students", {
    headers: { "content-type": "application/json", Prefer: "return=representation,resolution=merge-duplicates" },
    query: { on_conflict: "teacher_id,student_id" },
    body: JSON.stringify({
      teacher_id: teacher.id,
      student_id: student.id,
      created_at: new Date().toISOString()
    })
  });
  sendJson(response, 201, { bootstrap: await loadSupabaseBootstrap(teacher.id) });
}

async function handleCreateStudentByTeacher(request, response) {
  if (!EFFECTIVE_SUPABASE || !EFFECTIVE_AUTH) {
    const state = await loadState();
    const body = await readJsonBody(request);
    const teacherId = String(body.teacherId || "");
    const teacher = state.users.find((user) => user.id === teacherId && user.role === "teacher");
    if (!teacher) {
      sendJson(response, 403, { error: "Solo un profesor demo puede crear alumnos" });
      return;
    }
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    if (!name) {
      sendJson(response, 400, { error: "Falta el nombre del alumno" });
      return;
    }
    if (email && state.users.some((user) => String(user.email || "").toLowerCase() === email)) {
      sendJson(response, 409, { error: "Ya existe un usuario demo con ese email" });
      return;
    }
    const student = {
      id: randomUUID(),
      name,
      email: email || null,
      role: "student",
      createdAt: new Date().toISOString()
    };
    state.users.push(student);
    state.progress[student.id] = { approved: [], currentLesson: 0 };
    await saveState(state);
    sendJson(response, 201, { bootstrap: buildBootstrap(state, teacher.id) });
    return;
  }
  const url = new URL(request.url, `http://127.0.0.1:${PORT}`);
  const resolved = await resolveSupabaseActor(request, url, "teacher");
  if (resolved.error) {
    sendJson(response, resolved.error.status, { error: resolved.error.message });
    return;
  }
  const teacher = resolved.actor;

  const body = await readJsonBody(request);
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!name || !email || password.length < 6) {
    sendJson(response, 400, { error: "Nombre, email y una contrasena de al menos 6 caracteres son obligatorios" });
    return;
  }

  const authCreateResponse = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: "POST",
    headers: supabaseHeaders({ "content-type": "application/json" }),
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
      user_metadata: { name }
    })
  });
  const authCreateText = await authCreateResponse.text();
  const authCreateData = authCreateText ? JSON.parse(authCreateText) : null;
  if (!authCreateResponse.ok) {
    throw new Error(authCreateData?.msg || authCreateData?.error || authCreateText || "No se pudo crear el alumno en Auth");
  }

  const studentId = authCreateData.user?.id;
  if (!studentId) {
    throw new Error("Supabase Auth no devolvio el id del alumno");
  }

  await supabaseRequest("POST", "/rest/v1/profiles", {
    headers: { "content-type": "application/json", Prefer: "return=representation,resolution=merge-duplicates" },
    query: { on_conflict: "id" },
    body: JSON.stringify({
      id: studentId,
      email,
      name,
      role: "student",
      created_at: new Date().toISOString()
    })
  });

  await supabaseRequest("POST", "/rest/v1/student_progress", {
    headers: { "content-type": "application/json", Prefer: "return=representation,resolution=merge-duplicates" },
    query: { on_conflict: "student_id" },
    body: JSON.stringify({
      student_id: studentId,
      approved: [],
      current_lesson: 0,
      updated_at: new Date().toISOString()
    })
  });

  await supabaseRequest("POST", "/rest/v1/teacher_students", {
    headers: { "content-type": "application/json", Prefer: "return=representation,resolution=merge-duplicates" },
    query: { on_conflict: "teacher_id,student_id" },
    body: JSON.stringify({
      teacher_id: teacher.id,
      student_id: studentId,
      created_at: new Date().toISOString()
    })
  });

  sendJson(response, 201, { bootstrap: await loadSupabaseBootstrap(teacher.id) });
}

async function handleReviewSubmission(request, response, id) {
  if (EFFECTIVE_SUPABASE) {
    const url = new URL(request.url, `http://127.0.0.1:${PORT}`);
    const resolved = await resolveSupabaseActor(request, url, "teacher");
    if (resolved.error) {
      sendJson(response, resolved.error.status, { error: resolved.error.message });
      return;
    }
    const body = await readJsonBody(request);
    const teacher = resolved.actor;
    const existingRows = await supabaseRequest("GET", "/rest/v1/submissions", {
      query: { select: "*", id: `eq.${id}` }
    });
    const submission = existingRows[0];
    if (!submission) {
      sendJson(response, 404, { error: "Entrega no encontrada" });
      return;
    }
    const assignmentRows = await supabaseRequest("GET", "/rest/v1/teacher_students", {
      query: { select: "*", teacher_id: `eq.${teacher.id}`, student_id: `eq.${submission.student_id}` }
    });
    if (!assignmentRows.length) {
      sendJson(response, 403, { error: "No podes revisar entregas de alumnos no asignados" });
      return;
    }
    const action = body.action === "approve" ? "approve" : "repeat";
    const teacherReply = String(body.teacherReply || "").trim() || (action === "approve"
      ? "Buen trabajo. La entrega queda aprobada."
      : "Repeti la entrega mas lento y enfocate en el punto marcado por la IA.");
    const updatedRows = await supabaseRequest("PATCH", "/rest/v1/submissions", {
      headers: { "content-type": "application/json", Prefer: "return=representation" },
      query: { id: `eq.${id}` },
      body: JSON.stringify({
        status: action === "approve" ? "Aprobada por profesor" : "Repetir clase",
        teacher_reply: teacherReply,
        updated_at: new Date().toISOString()
      })
    });
    let progress = { approved: [], currentLesson: 0 };
    if (action === "approve") {
      const progressRows = await supabaseRequest("GET", "/rest/v1/student_progress", {
        query: { select: "*", student_id: `eq.${submission.student_id}` }
      });
      const current = progressRows[0] || { approved: [], current_lesson: 0 };
      const approved = Array.from(new Set([...(current.approved || []), submission.lesson_index])).sort((a, b) => a - b);
      const currentLesson = Math.min(lessons.length - 1, Math.max(current.current_lesson || 0, submission.lesson_index + 1));
      await supabaseRequest("POST", "/rest/v1/student_progress", {
        headers: { "content-type": "application/json", Prefer: "return=representation,resolution=merge-duplicates" },
        query: { on_conflict: "student_id" },
        body: JSON.stringify({
          student_id: submission.student_id,
          approved,
          current_lesson: currentLesson,
          updated_at: new Date().toISOString()
        })
      });
      progress = { approved, currentLesson };
    }
    sendJson(response, 200, { submission: formatSubmissionSummary(updatedRows[0]), progress });
    return;
  }
  const state = await loadState();
  const submission = state.submissions.find((item) => item.id === id);
  if (!submission) {
    sendJson(response, 404, { error: "Entrega no encontrada" });
    return;
  }
  const body = await readJsonBody(request);
  const action = body.action === "approve" ? "approve" : "repeat";
  submission.teacherReply = String(body.teacherReply || "").trim() || (action === "approve"
    ? "Buen trabajo. La entrega queda aprobada."
    : "Repeti la entrega mas lento y enfocate en el punto marcado por la IA.");
  submission.status = action === "approve" ? "Aprobada por profesor" : "Repetir clase";
  submission.updatedAt = new Date().toLocaleString("es-AR");
  if (action === "approve") {
    const progress = getProgressForUser(state, submission.studentId);
    if (!progress.approved.includes(submission.lessonIndex)) {
      progress.approved.push(submission.lessonIndex);
      progress.approved.sort((a, b) => a - b);
    }
    progress.currentLesson = Math.min(lessons.length - 1, Math.max(progress.currentLesson, submission.lessonIndex + 1));
    state.progress[submission.studentId] = progress;
  }
  await saveState(state);
  sendJson(response, 200, {
    submission: formatSubmissionSummary(submission),
    progress: getProgressForUser(state, submission.studentId)
  });
}

async function serveStatic(request, response) {
  const filePath = sanitizePath(request.url);
  if (!filePath) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }
  try {
    const content = await readFile(filePath);
    const type = mimeTypes[extname(filePath)] || "application/octet-stream";
    response.writeHead(200, { "content-type": type, "cache-control": "no-store" });
    response.end(content);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
}

function createAppServer() {
  return createHttpServer(async (request, response) => {
    const url = new URL(request.url, `http://127.0.0.1:${PORT}`);
    try {
      if (request.method === "GET" && url.pathname === "/api/config") {
        await handleConfig(response);
        return;
      }
      if (request.method === "POST" && url.pathname === "/api/auth/profile") {
        await handleEnsureProfile(request, response);
        return;
      }
      if (request.method === "GET" && url.pathname === "/api/bootstrap") {
        await handleBootstrap(request, response, url);
        return;
      }
      if (request.method === "GET" && url.pathname === "/api/gp-files") {
        await handleGpFileList(response);
        return;
      }
      if (request.method === "GET" && url.pathname === "/api/gp-file") {
        await handleGpFile(response, url);
        return;
      }
      if (request.method === "GET" && url.pathname === "/api/podcast-audio") {
        await handlePodcastAudio(response, url);
        return;
      }
      if (request.method === "POST" && url.pathname === "/api/users") {
        await handleCreateUser(request, response);
        return;
      }
      if (request.method === "POST" && url.pathname === "/api/progress") {
        await handleUpdateProgress(request, response);
        return;
      }
      if (request.method === "POST" && url.pathname === "/api/submissions") {
        await handleCreateSubmission(request, response);
        return;
      }
      if (request.method === "GET" && url.pathname.startsWith("/api/submissions/") && url.pathname.endsWith("/audio")) {
        const [, , , submissionId] = url.pathname.split("/");
        await handleSubmissionAudio(request, response, url, submissionId);
        return;
      }
      if (request.method === "POST" && url.pathname === "/api/teacher/students") {
        await handleAssignStudent(request, response);
        return;
      }
      if (request.method === "POST" && url.pathname === "/api/teacher/create-student") {
        await handleCreateStudentByTeacher(request, response);
        return;
      }
      if (request.method === "POST" && url.pathname.startsWith("/api/submissions/") && url.pathname.endsWith("/review")) {
        const [, , , submissionId] = url.pathname.split("/");
        await handleReviewSubmission(request, response, submissionId);
        return;
      }
      if (request.method === "POST" && url.pathname === "/api/analyze") {
        await handleAnalyze(request, response, url);
        return;
      }
      if (request.method === "GET") {
        await serveStatic(request, response);
        return;
      }
      response.writeHead(405);
      response.end("Method not allowed");
    } catch (error) {
      sendJson(response, 500, { error: error.message });
    }
  });
}

function startServer(port = PORT) {
  const server = createAppServer();
  server.listen(port, "127.0.0.1", () => {
    console.log(`Bajo Coach IA disponible en http://127.0.0.1:${port}`);
  });
  return server;
}

export {
  createAppServer,
  startServer
};

export const __testing = {
  buildBootstrap,
  buildExpectedEvents,
  compareWithReference,
  compareWithBestReferenceWindow,
  compareWithReferenceDTW,
  formatSubmissionSummary,
  detectPitch,
  frequencyToPitch,
  getProgressForUser,
  getStudentIds,
  localFeedback,
  bassWrittenNoteToSoundingMidi,
  midiForNoteName,
  noteNameForMidi,
  noteToMidi,
  parseAubioTimes,
  parseBassTabEvents,
  parsePitchOutput,
  scoreAnalysis
};

if (import.meta.url === `file://${process.argv[1]}`) {
  startServer();
}

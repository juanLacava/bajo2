import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { basename, extname, join, normalize, relative, resolve } from "node:path";
import { spawn } from "node:child_process";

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

const PORT = Number(process.env.PORT || 5173);
const ROOT = process.cwd();
const UPLOAD_DIR = join(ROOT, "uploads");
const DATA_DIR = join(ROOT, "data");
const PODCAST_DIR = join(ROOT, "podcasts");
const STATE_PATH = join(DATA_DIR, "app-state.json");
const GP_LIBRARY_DIR = resolve(process.env.GP_LIBRARY_DIR || join(process.env.HOME || ROOT, "Descargas", "gp"));
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const PUBLIC_FILES = new Set(["/index.html", "/app.js", "/styles.css"]);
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

const lessons = [
  { tempo: 60, expectedNotes: ["E2", "A2", "D3", "G3"], expectedPattern: [{ note: "E2", startBeat: 0, durationBeats: 0.9 }, { note: "A2", startBeat: 1, durationBeats: 0.9 }, { note: "D3", startBeat: 2, durationBeats: 0.9 }, { note: "G3", startBeat: 3, durationBeats: 0.9 }], focus: "volumen parejo, afinacion y ruidos entre cuerdas" },
  { tempo: 65, expectedNotes: ["E2"], expectedCount: 8, expectedStepBeats: 1, expectedDurationBeats: 0.9, expectedPattern: [{ note: "E2", startBeat: 0, durationBeats: 0.9 }, { note: "E2", startBeat: 1, durationBeats: 0.9 }, { note: "E2", startBeat: 2, durationBeats: 0.9 }, { note: "E2", startBeat: 3, durationBeats: 0.9 }, { note: "E2", startBeat: 4, durationBeats: 0.9 }, { note: "E2", startBeat: 5, durationBeats: 0.9 }, { note: "E2", startBeat: 6, durationBeats: 0.9 }, { note: "E2", startBeat: 7, durationBeats: 0.9 }], focus: "estabilidad con el click, silencios y cortes limpios" },
  { tempo: 60, expectedNotes: ["F2", "F#2", "G2", "G#2", "B2", "C3", "C#3", "D3"], expectedPattern: [{ note: "F2", startBeat: 0, durationBeats: 0.9 }, { note: "F#2", startBeat: 1, durationBeats: 0.9 }, { note: "G2", startBeat: 2, durationBeats: 0.9 }, { note: "G#2", startBeat: 3, durationBeats: 0.9 }, { note: "B2", startBeat: 4, durationBeats: 0.9 }, { note: "C3", startBeat: 5, durationBeats: 0.9 }, { note: "C#3", startBeat: 6, durationBeats: 0.9 }, { note: "D3", startBeat: 7, durationBeats: 0.9 }], focus: "notas correctas, lectura de tab y separacion entre notas" },
  { tempo: 70, expectedNotes: ["E2"], expectedCount: 8, expectedStepBeats: 0.5, expectedDurationBeats: 0.45, expectedPattern: [{ note: "E2", startBeat: 0, durationBeats: 0.45 }, { note: "E2", startBeat: 0.5, durationBeats: 0.45 }, { note: "E2", startBeat: 1, durationBeats: 0.45 }, { note: "E2", startBeat: 1.5, durationBeats: 0.45 }, { note: "E2", startBeat: 2, durationBeats: 0.45 }, { note: "E2", startBeat: 2.5, durationBeats: 0.45 }, { note: "E2", startBeat: 3, durationBeats: 0.45 }, { note: "E2", startBeat: 3.5, durationBeats: 0.45 }], focus: "regularidad entre notas y subdivision interna" },
  { tempo: 65, expectedNotes: ["G2", "A2", "B2", "C3", "D3", "E3", "F#3"], expectedPattern: [{ note: "G2", startBeat: 0, durationBeats: 0.9 }, { note: "A2", startBeat: 1, durationBeats: 0.9 }, { note: "B2", startBeat: 2, durationBeats: 0.9 }, { note: "C3", startBeat: 3, durationBeats: 0.9 }, { note: "D3", startBeat: 4, durationBeats: 0.9 }, { note: "E3", startBeat: 5, durationBeats: 0.9 }, { note: "F#3", startBeat: 6, durationBeats: 0.9 }], focus: "fluidez, raiz reconocible y notas de la escala" },
  { tempo: 65, expectedNotes: ["G2", "B2", "D3", "E2", "G2", "B2"], expectedPattern: [{ note: "G2", startBeat: 0, durationBeats: 0.9 }, { note: "B2", startBeat: 1, durationBeats: 0.9 }, { note: "D3", startBeat: 2, durationBeats: 0.9 }, { note: "E2", startBeat: 3, durationBeats: 0.9 }, { note: "G2", startBeat: 4, durationBeats: 0.9 }, { note: "B2", startBeat: 5, durationBeats: 0.9 }], focus: "claridad armonica entre mayor y menor" },
  { tempo: 80, expectedNotes: [], focus: "continuidad, forma y entrada correcta" },
  { tempo: 60, expectedNotes: [], focus: "ruidos entre notas, duracion y apagado" },
  { tempo: 80, expectedNotes: ["A2", "C3", "D3", "E3", "G3"], focus: "fraseo, escala y resolucion de frases" },
  { tempo: 80, expectedNotes: [], focus: "estabilidad, patron y relacion con bateria" },
  { tempo: 70, expectedNotes: [], focus: "comparacion de notas, ritmo y memoria auditiva" },
  { tempo: 80, expectedNotes: [], focus: "sonido, tiempo, limpieza, forma y groove" },
  { tempo: 70, expectedNotes: ["E2", "E3", "A2", "A3", "D3", "D4", "G2", "G3"], expectedPattern: [{ note: "E2", startBeat: 0, durationBeats: 0.8 }, { note: "E3", startBeat: 1, durationBeats: 0.8 }, { note: "A2", startBeat: 2, durationBeats: 0.8 }, { note: "A3", startBeat: 3, durationBeats: 0.8 }, { note: "D3", startBeat: 4, durationBeats: 0.8 }, { note: "D4", startBeat: 5, durationBeats: 0.8 }, { note: "G2", startBeat: 6, durationBeats: 0.8 }, { note: "G3", startBeat: 7, durationBeats: 0.8 }], focus: "saltos limpios, registro y ubicacion en el mastil" },
  { tempo: 75, expectedNotes: [], focus: "dinamica y control del ataque" },
  { tempo: 70, expectedNotes: ["A2", "B2", "C3", "D3", "E3", "F3", "G3"], focus: "color menor y fluidez" },
  { tempo: 72, expectedNotes: ["G2", "B2", "D3", "C3", "E3", "G3", "D3", "F#3", "A3"], expectedPattern: [{ note: "G2", startBeat: 0, durationBeats: 0.8 }, { note: "B2", startBeat: 1, durationBeats: 0.8 }, { note: "D3", startBeat: 2, durationBeats: 0.8 }, { note: "C3", startBeat: 3, durationBeats: 0.8 }, { note: "E3", startBeat: 4, durationBeats: 0.8 }, { note: "G3", startBeat: 5, durationBeats: 0.8 }, { note: "D3", startBeat: 6, durationBeats: 0.8 }, { note: "F#3", startBeat: 7, durationBeats: 0.8 }, { note: "A3", startBeat: 8, durationBeats: 0.8 }], focus: "claridad armonica, notas objetivo y cambios de acorde" },
  { tempo: 60, expectedNotes: ["E2"], expectedCount: 16, expectedStepBeats: 0.25, expectedDurationBeats: 0.22, expectedPattern: [{ note: "E2", startBeat: 0, durationBeats: 0.22 }, { note: "E2", startBeat: 0.25, durationBeats: 0.22 }, { note: "E2", startBeat: 0.5, durationBeats: 0.22 }, { note: "E2", startBeat: 0.75, durationBeats: 0.22 }, { note: "E2", startBeat: 1, durationBeats: 0.22 }, { note: "E2", startBeat: 1.25, durationBeats: 0.22 }, { note: "E2", startBeat: 1.5, durationBeats: 0.22 }, { note: "E2", startBeat: 1.75, durationBeats: 0.22 }, { note: "E2", startBeat: 2, durationBeats: 0.22 }, { note: "E2", startBeat: 2.25, durationBeats: 0.22 }, { note: "E2", startBeat: 2.5, durationBeats: 0.22 }, { note: "E2", startBeat: 2.75, durationBeats: 0.22 }, { note: "E2", startBeat: 3, durationBeats: 0.22 }, { note: "E2", startBeat: 3.25, durationBeats: 0.22 }, { note: "E2", startBeat: 3.5, durationBeats: 0.22 }, { note: "E2", startBeat: 3.75, durationBeats: 0.22 }], focus: "precision y subdivision interna" },
  { tempo: 70, expectedNotes: ["E2", "E3", "A2", "A3"], expectedPattern: [{ note: "E2", startBeat: 0, durationBeats: 0.75 }, { note: "E3", startBeat: 1, durationBeats: 0.75 }, { note: "A2", startBeat: 2, durationBeats: 0.75 }, { note: "A3", startBeat: 3, durationBeats: 0.75 }], focus: "control de ruido y consistencia" },
  { tempo: 85, expectedNotes: ["G2", "A2", "B2", "C3", "D3", "E3", "F3"], expectedPattern: [{ note: "G2", startBeat: 0, durationBeats: 0.8 }, { note: "A2", startBeat: 1, durationBeats: 0.8 }, { note: "B2", startBeat: 2, durationBeats: 0.8 }, { note: "C3", startBeat: 3, durationBeats: 0.8 }, { note: "D3", startBeat: 4, durationBeats: 0.8 }, { note: "E3", startBeat: 5, durationBeats: 0.8 }, { note: "F3", startBeat: 6, durationBeats: 0.8 }], focus: "conexion entre acordes, forma blues y continuidad" },
  { tempo: 65, expectedNotes: [], focus: "lectura precisa, subdivisiones y silencios" },
  { tempo: 80, expectedNotes: [], focus: "criterio musical, forma, espacio y soporte a la cancion" },
  { tempo: 85, expectedNotes: [], focus: "interpretacion completa, groove, sonido y forma" }
];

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
  if (!USE_SUPABASE || !SUPABASE_GP_BUCKET) return [];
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
    if (USE_SUPABASE && SUPABASE_GP_BUCKET) {
      const files = await collectSupabaseGpFiles();
      sendJson(response, 200, { source: "supabase", bucket: SUPABASE_GP_BUCKET, files });
      return;
    }
    const files = await collectGpFiles();
    sendJson(response, 200, { source: "local", directory: GP_LIBRARY_DIR, files });
  } catch (error) {
    sendJson(response, 200, {
      source: USE_SUPABASE && SUPABASE_GP_BUCKET ? "supabase" : "local",
      bucket: SUPABASE_GP_BUCKET || undefined,
      directory: GP_LIBRARY_DIR,
      files: [],
      error: error.message || "No se pudo leer la biblioteca GP"
    });
  }
}

async function handleGpFile(response, url) {
  const source = url.searchParams.get("source") || (USE_SUPABASE && SUPABASE_GP_BUCKET ? "supabase" : "local");
  const requestedPath = url.searchParams.get("path") || "";
  if (source === "supabase") {
    if (!USE_SUPABASE || !SUPABASE_GP_BUCKET || !isAllowedSupabaseGpPath(requestedPath)) {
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

function runCommand(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (data) => {
      stdout += data.toString();
    });
    child.stderr.on("data", (data) => {
      stderr += data.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`${command} fallo con codigo ${code}: ${stderr}`));
    });
  });
}

async function convertToWav(inputPath, outputPath) {
  await runCommand("ffmpeg", ["-y", "-i", inputPath, "-ac", "1", "-ar", "44100", "-vn", outputPath]);
}

async function detectPitch(wavPath) {
  const { stdout } = await runCommand("aubio", ["pitch", "-i", wavPath, "-u", "Hz", "-m", "schmitt", "-s", "-60"]);
  return stdout
    .trim()
    .split("\n")
    .map((line) => {
      const [time, frequency] = line.trim().split(/\s+/).map(Number);
      return { time, frequency };
    })
    .filter((point) => Number.isFinite(point.time) && point.frequency >= 40 && point.frequency <= 500);
}

async function detectOnsets(wavPath) {
  try {
    const { stdout } = await runCommand("aubio", ["onset", "-i", wavPath, "-s", "-55"]);
    return stdout
      .trim()
      .split("\n")
      .map((line) => Number(line.trim().split(/\s+/)[0]))
      .filter((time) => Number.isFinite(time) && time >= 0);
  } catch {
    return [];
  }
}

async function detectAudioStats(wavPath) {
  try {
    const { stderr } = await runCommand("ffmpeg", ["-hide_banner", "-i", wavPath, "-af", "volumedetect", "-f", "null", "-"]);
    const meanMatch = stderr.match(/mean_volume:\s*(-?\d+(?:\.\d+)?) dB/);
    const maxMatch = stderr.match(/max_volume:\s*(-?\d+(?:\.\d+)?) dB/);
    const durationMatch = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
    const meanVolumeDb = meanMatch ? Number(meanMatch[1]) : null;
    const maxVolumeDb = maxMatch ? Number(maxMatch[1]) : null;
    const durationSeconds = durationMatch
      ? Number(durationMatch[1]) * 3600 + Number(durationMatch[2]) * 60 + Number(durationMatch[3])
      : null;
    return {
      meanVolumeDb,
      maxVolumeDb,
      dynamicRangeDb: Number.isFinite(meanVolumeDb) && Number.isFinite(maxVolumeDb) ? Number((maxVolumeDb - meanVolumeDb).toFixed(1)) : null,
      durationSeconds: Number.isFinite(durationSeconds) ? Number(durationSeconds.toFixed(3)) : null,
      clipped: Number.isFinite(maxVolumeDb) ? maxVolumeDb > -1 : false,
      tooQuiet: Number.isFinite(meanVolumeDb) ? meanVolumeDb < -42 : false
    };
  } catch {
    return {
      meanVolumeDb: null,
      maxVolumeDb: null,
      dynamicRangeDb: null,
      durationSeconds: null,
      clipped: false,
      tooQuiet: false
    };
  }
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

function frequencyToNote(frequency) {
  return frequencyToPitch(frequency);
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function mode(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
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

function scoreNudge(signature, salt, amplitude = 4) {
  const raw = Math.sin((signature + salt) * 12.9898) * 43758.5453;
  const normalized = raw - Math.floor(raw);
  return Math.round((normalized * 2 - 1) * amplitude);
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function meanAbsolute(values) {
  if (!values.length) return 0;
  return average(values.map((value) => Math.abs(value)));
}

function stdDeviation(values) {
  if (values.length < 2) return 0;
  const mean = average(values);
  const variance = average(values.map((value) => (value - mean) ** 2));
  return Math.sqrt(variance);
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

function groupNotes(points) {
  if (!points.length) return [];
  const groups = [];
  let current = { start: points[0].time, end: points[0].time, frequencies: [points[0].frequency] };
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index];
    const previous = points[index - 1];
    const previousMidi = frequencyToNote(previous.frequency).midi;
    const currentMidi = frequencyToNote(point.frequency).midi;
    const gap = point.time - previous.time;
    if (Math.abs(currentMidi - previousMidi) <= 1 && gap < 0.18) {
      current.end = point.time;
      current.frequencies.push(point.frequency);
    } else {
      groups.push(current);
      current = { start: point.time, end: point.time, frequencies: [point.frequency] };
    }
  }
  groups.push(current);
  return groups
    .map((group) => buildNoteFromSegment(group.start, group.end, group.frequencies))
    .filter((group) => group.duration > 0.05 && group.samples >= 3);
}

function buildNoteFromSegment(start, end, frequencies) {
  const midiValues = frequencies.map((frequency) => frequencyToPitch(frequency).midiFloat);
  const medianMidi = median(midiValues);
  const medianFrequency = 440 * (2 ** ((medianMidi - 69) / 12));
  const pitchInfo = frequencyToPitch(medianFrequency);
  const noteVotes = frequencies.map((frequency) => frequencyToPitch(frequency).note);
  const mainNote = mode(noteVotes) || pitchInfo.note;
  const noteMidi = midiForNoteName(mainNote) ?? pitchInfo.midi;
  const centValues = midiValues.map((midi) => (midi - noteMidi) * 100);
  const centOffset = median(centValues);
  const stabilityCents = stdDeviation(centValues);
  const confidence = noteVotes.filter((note) => note === mainNote).length / Math.max(1, noteVotes.length);
  return {
    note: mainNote,
    midi: noteMidi,
    midiFloat: Number(medianMidi.toFixed(3)),
    cents: Number(centOffset.toFixed(1)),
    frequency: Number(medianFrequency.toFixed(2)),
    start: Number(start.toFixed(3)),
    end: Number(end.toFixed(3)),
    duration: Number(Math.max(0, end - start).toFixed(3)),
    stability: Number(stabilityCents.toFixed(1)),
    confidence: Number(confidence.toFixed(2)),
    samples: frequencies.length
  };
}

function mergeAdjacentNotes(notes) {
  if (!notes.length) return [];
  const merged = [];
  for (const note of notes) {
    const previous = merged.at(-1);
    const gap = previous ? note.start - previous.end : Infinity;
    if (previous && previous.midi === note.midi && gap >= 0 && gap < 0.075) {
      const totalSamples = previous.samples + note.samples;
      previous.end = note.end;
      previous.duration = Number(Math.max(0.05, previous.end - previous.start).toFixed(3));
      previous.frequency = Number(((previous.frequency * previous.samples + note.frequency * note.samples) / totalSamples).toFixed(2));
      previous.cents = Number(((previous.cents * previous.samples + note.cents * note.samples) / totalSamples).toFixed(1));
      previous.stability = Number(Math.max(previous.stability, note.stability).toFixed(1));
      previous.confidence = Number(((previous.confidence * previous.samples + note.confidence * note.samples) / totalSamples).toFixed(2));
      previous.samples = totalSamples;
    } else {
      merged.push({ ...note });
    }
  }
  return merged;
}

function legacyGroupNotes(points) {
  if (!points.length) return [];
  const groups = [];
  let current = { start: points[0].time, end: points[0].time, frequencies: [points[0].frequency] };
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index];
    const previous = points[index - 1];
    const previousMidi = frequencyToNote(previous.frequency).midi;
    const currentMidi = frequencyToNote(point.frequency).midi;
    const gap = point.time - previous.time;
    if (Math.abs(currentMidi - previousMidi) <= 1 && gap < 0.18) {
      current.end = point.time;
      current.frequencies.push(point.frequency);
    } else {
      groups.push(current);
      current = { start: point.time, end: point.time, frequencies: [point.frequency] };
    }
  }
  groups.push(current);
  return groups
    .map((group) => {
      const frequency = median(group.frequencies);
      const { note, midi } = frequencyToNote(frequency);
      return {
        note,
        midi,
        frequency: Number(frequency.toFixed(2)),
        start: Number(group.start.toFixed(3)),
        end: Number(group.end.toFixed(3)),
        duration: Number(Math.max(0, group.end - group.start).toFixed(3)),
        stability: Number(stdDeviation(group.frequencies).toFixed(2)),
        samples: group.frequencies.length
      };
    })
    .filter((group) => group.duration > 0.05);
}

function segmentNotesByOnsets(points, onsets) {
  if (!points.length) return [];
  const filteredOnsets = [...new Set(onsets.filter((time) => Number.isFinite(time) && time >= 0))].sort((a, b) => a - b);
  if (!filteredOnsets.length) return groupNotes(points);

  const notes = [];
  const effectiveOnsets = filteredOnsets[0] > points[0].time + 0.08 ? [points[0].time, ...filteredOnsets] : filteredOnsets;
  for (let index = 0; index < effectiveOnsets.length; index += 1) {
    const start = effectiveOnsets[index];
    const nextStart = effectiveOnsets[index + 1] ?? (points.at(-1)?.time ?? start);
    const segment = points.filter((point) => point.time >= start - 0.015 && point.time < nextStart - 0.015);
    if (!segment.length) continue;
    const pitches = segment.map((point) => point.frequency);
    notes.push(buildNoteFromSegment(start, segment.at(-1)?.time ?? nextStart, pitches));
  }
  return mergeAdjacentNotes(notes.filter((note) => note.duration >= 0.05 && note.samples >= 3));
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
    return lesson.expectedPattern.map((event, index) => ({
      note: event.note || null,
      midi: midiForNoteName(event.note || null),
      index,
      expectedStart: Number(((event.startBeat || 0) * (60 / lesson.tempo)).toFixed(3)),
      expectedDuration: Number((((event.durationBeats || 0.85)) * (60 / lesson.tempo)).toFixed(3))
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
      expectedStart: Number((index * stepBeats * (60 / lesson.tempo)).toFixed(3)),
      expectedDuration: Number((durationBeats * (60 / lesson.tempo)).toFixed(3))
    }));
  }
  return detectedNotes.map((note, index) => ({
    note: null,
    midi: null,
    index,
    expectedStart: Number((index * stepBeats * (60 / lesson.tempo)).toFixed(3)),
    expectedDuration: Number((durationBeats * (60 / lesson.tempo)).toFixed(3))
  }));
}

function compareToLesson(lesson, notes) {
  const expectedEvents = buildExpectedEvents(lesson, notes);
  const beatDuration = 60 / lesson.tempo;
  const timingOffset = timingOffsetFor(expectedEvents, notes);
  const usedActualIndexes = new Set();
  const pairs = expectedEvents.map((expected, index) => {
    const adjustedStart = expected.expectedStart + timingOffset;
    const searchWindow = Math.max(0.16, Math.min(0.42, beatDuration * 0.52));
    let best = null;
    for (let actualIndex = 0; actualIndex < notes.length; actualIndex += 1) {
      if (usedActualIndexes.has(actualIndex)) continue;
      const actual = notes[actualIndex];
      const onsetDistance = Math.abs(actual.start - adjustedStart);
      const noteDistance = expected.midi === null ? 0 : Math.abs(actual.midi - expected.midi);
      if (onsetDistance > searchWindow && actualIndex !== index) continue;
      const score = (onsetDistance * 1000) + (noteDistance * 120) + Math.abs(actualIndex - index) * 40;
      if (!best || score < best.score) best = { actual, actualIndex, score };
    }
    if (!best && notes[index] && !usedActualIndexes.has(index)) {
      best = { actual: notes[index], actualIndex: index, score: 9999 };
    }
    const actual = best?.actual || null;
    if (best) usedActualIndexes.add(best.actualIndex);
    const centsError = actual && expected.midi !== null
      ? Number((((actual.midiFloat ?? actual.midi) - expected.midi) * 100).toFixed(1))
      : null;
    const onsetErrorMs = actual ? Math.round(((actual.start - adjustedStart) * 1000)) : null;
    const durationErrorMs = actual ? Math.round((actual.duration - expected.expectedDuration) * 1000) : null;
    const noteCorrect = actual
      ? (expected.note ? Math.abs(centsError ?? 999) <= 50 : true)
      : false;
    return {
      index,
      actualIndex: best?.actualIndex ?? null,
      expectedNote: expected.note,
      detectedNote: actual?.note || null,
      centsError,
      intonationCents: actual ? actual.cents ?? null : null,
      pitchStabilityCents: actual ? actual.stability ?? null : null,
      pitchConfidence: actual ? actual.confidence ?? null : null,
      onsetErrorMs,
      durationErrorMs,
      expectedStartMs: Math.round(adjustedStart * 1000),
      rawExpectedStartMs: Math.round(expected.expectedStart * 1000),
      expectedDurationMs: Math.round(expected.expectedDuration * 1000),
      noteCorrect
    };
  });
  const matchedActualIndexes = new Set(pairs.map((pair) => pair.actualIndex).filter((value) => value !== null));
  return {
    expectedEvents,
    pairs,
    timingOffsetMs: Math.round(timingOffset * 1000),
    missingNotes: pairs.filter((pair) => !pair.detectedNote).length,
    extraNotes: Math.max(0, notes.length - matchedActualIndexes.size),
    unmatchedActualIndexes: notes.map((_, index) => index).filter((index) => !matchedActualIndexes.has(index))
  };
}

function scoreAnalysis(lesson, notes, points, onsets = [], audioStats = {}) {
  const detectedNotes = notes.map((note) => note.note);
  const uniqueDetected = [...new Set(detectedNotes)];
  const tempoDetected = estimateTempo(notes);
  const comparison = compareToLesson(lesson, notes);
  const expectedSpanSeconds = comparison.expectedEvents.length
    ? Math.max(...comparison.expectedEvents.map((event) => event.expectedStart + event.expectedDuration))
    : Math.max(1, audioStats.durationSeconds || 0);
  const actualSpanSeconds = notes.length
    ? Math.max(...notes.map((note) => note.end)) - Math.min(...notes.map((note) => note.start))
    : audioStats.durationSeconds || 0;
  const performanceDurationErrorMs = Math.round(Math.abs(actualSpanSeconds - expectedSpanSeconds) * 1000);
  const signature = signalSignatureValue({ audioStats, notes, points, onsets, actualSpanSeconds });
  const noteComparisons = comparison.pairs.filter((pair) => pair.expectedNote);
  const matchedPairs = comparison.pairs.filter((pair) => pair.detectedNote);
  const noteAccuracy = !notes.length
    ? 0
    : noteComparisons.length
    ? noteComparisons.filter((pair) => pair.noteCorrect).length / noteComparisons.length
    : clamp(uniqueDetected.length / Math.max(1, Math.min(notes.length || 1, 4)), 0.45, 0.95);
  const meanPitchError = meanAbsolute(noteComparisons.map((pair) => pair.centsError).filter((value) => Number.isFinite(value)));
  const intonationPenalty = noteComparisons.length ? clamp(meanPitchError / 2.4, 0, 28) : 0;
  const completionRatio = comparison.pairs.length ? matchedPairs.length / comparison.pairs.length : 1;
  const attackCoverage = comparison.expectedEvents.length
    ? clamp(notes.length / comparison.expectedEvents.length, 0, 1.2)
    : 1;
  const noteScore = Math.round(clamp((notes.length ? 20 : 8) + noteAccuracy * 52 + completionRatio * 18 + attackCoverage * 10 - intonationPenalty - comparison.extraNotes * 4 + scoreNudge(signature, 11, 3), 8, 98));

  const onsetErrors = comparison.pairs.map((pair) => pair.onsetErrorMs).filter((value) => Number.isFinite(value));
  const meanOnsetError = meanAbsolute(onsetErrors);
  const tempoError = tempoDetected ? Math.abs(tempoDetected - lesson.tempo) : 20;
  const entranceSpread = stdDeviation(onsetErrors);
  const attackCountPenalty = Math.abs(notes.length - comparison.expectedEvents.length) * 6;
  const totalDurationPenalty = performanceDurationErrorMs / 95;
  const timingPenalty = (meanOnsetError / 5.5) + (tempoError * 0.85) + comparison.missingNotes * 5 + (entranceSpread / 28) + attackCountPenalty + totalDurationPenalty;
  const timeScore = notes.length ? Math.round(clamp(100 - timingPenalty + scoreNudge(signature, 23, 4), 8, 98)) : 8;

  const beatDuration = 60 / lesson.tempo;
  const durationErrors = comparison.pairs
    .map((pair) => pair.durationErrorMs)
    .filter((value) => Number.isFinite(value));
  const meanDurationError = meanAbsolute(durationErrors);
  const durationBalance = stdDeviation(durationErrors);
  const durationScore = notes.length ? Math.round(clamp(98 - (meanDurationError / 22) - (durationBalance / 35) - comparison.missingNotes * 4 - comparison.extraNotes * 2 + scoreNudge(signature, 37, 4), 10, 98)) : 10;

  const span = points.length > 1 ? Math.max(points.at(-1).time - points[0].time, beatDuration) : beatDuration;
  const sustainedRatio = notes.reduce((sum, note) => sum + note.duration, 0) / span;
  const pitchInstability = average(notes.map((note) => note.stability || 0));
  const pitchConfidence = average(notes.map((note) => note.confidence || 0));
  const volumePenalty = (audioStats.tooQuiet ? 12 : 0)
    + (audioStats.clipped ? 16 : 0)
    + (Number.isFinite(audioStats.dynamicRangeDb) && audioStats.dynamicRangeDb < 2.5 ? 5 : 0);
  const cleanlinessScore = notes.length ? Math.round(clamp(63 + sustainedRatio * 20 + pitchConfidence * 12 - pitchInstability * 0.55 - comparison.extraNotes * 4 - volumePenalty + scoreNudge(signature, 41, 3), 20, 96)) : 20;

  const durationStd = stdDeviation(notes.map((note) => note.duration));
  const onsetStd = stdDeviation(onsetErrors);
  const intervalStd = stdDeviation(notes.slice(1).map((note, index) => note.start - notes[index].start));
  const consistencyScore = notes.length ? Math.round(clamp(94 - durationStd * 95 - intervalStd * 70 - (onsetStd / 9) - (meanDurationError / 45) - (durationBalance / 35) - comparison.extraNotes * 3 + scoreNudge(signature, 53, 4), 12, 96)) : 12;
  const grooveScore = Math.round(clamp((timeScore * 0.5) + (consistencyScore * 0.25) + (durationScore * 0.15) + (cleanlinessScore * 0.1) - Math.max(0, 1 - attackCoverage) * 14 + scoreNudge(signature, 67, 3), 8, 97));

  const issues = [];
  if (!notes.length) issues.push("No se detectaron notas claras. Puede haber poco volumen, ruido o una toma demasiado corta.");
  if (comparison.missingNotes > 0) issues.push(`Faltan ${comparison.missingNotes} notas esperadas.`);
  if (comparison.extraNotes > 0) issues.push(`Aparecen ${comparison.extraNotes} notas extra o ataques duplicados.`);
  if (performanceDurationErrorMs > 450) issues.push(`La toma dura ${performanceDurationErrorMs} ms fuera de la duracion esperada del ejercicio.`);
  if (noteComparisons.some((pair) => pair.expectedNote && !pair.noteCorrect)) {
    const wrong = noteComparisons.filter((pair) => !pair.noteCorrect).slice(0, 3).map((pair) => {
      const cents = Number.isFinite(pair.centsError) ? ` (${pair.centsError > 0 ? "+" : ""}${pair.centsError} cents)` : "";
      return `#${pair.index + 1}: esperaba ${pair.expectedNote} y salio ${pair.detectedNote || "sin nota"}${cents}`;
    });
    issues.push(`Hay notas incorrectas: ${wrong.join("; ")}.`);
  }
  if (meanPitchError > 35) issues.push(`La afinacion se desvia ${Math.round(meanPitchError)} cents en promedio sobre las notas esperadas.`);
  if (meanOnsetError > 110) issues.push(`Las entradas se desalinean del pulso por ${Math.round(meanOnsetError)} ms en promedio.`);
  if (meanDurationError > 140) issues.push(`La duracion de las notas no esta pareja respecto al pulso.`);
  if (pitchInstability > 45 || cleanlinessScore < 65) issues.push("Hay ruido, cuerda vecina o pitch inestable entre notas.");
  if (audioStats.tooQuiet) issues.push("La toma esta muy baja de volumen; conviene acercar el bajo o subir ganancia sin saturar.");
  if (audioStats.clipped) issues.push("La toma satura; baja la ganancia de entrada para que la IA pueda leer mejor el ataque.");
  if (!issues.length) issues.push("La toma esta bastante alineada con la leccion y no aparece un problema dominante.");

  return {
    scores: {
      Tiempo: timeScore,
      Notas: noteScore,
      Duracion: durationScore,
      Limpieza: cleanlinessScore,
      Consistencia: consistencyScore,
      Groove: grooveScore
    },
    tempoDetected,
    detectedNotes,
    mainNote: mode(detectedNotes),
    uniqueDetected,
    onsetsDetected: onsets.map((time) => Number(time.toFixed(3))),
    comparison,
    metrics: {
      noteAccuracy: Number((noteAccuracy * 100).toFixed(1)),
      completion: Number((completionRatio * 100).toFixed(1)),
      meanPitchErrorCents: Math.round(meanPitchError),
      meanOnsetErrorMs: Math.round(meanOnsetError),
      meanDurationErrorMs: Math.round(meanDurationError),
      performanceDurationErrorMs,
      expectedSpanSeconds: Number(expectedSpanSeconds.toFixed(3)),
      actualSpanSeconds: Number(actualSpanSeconds.toFixed(3)),
      attackCoverage: Number((attackCoverage * 100).toFixed(1)),
      takeFingerprint: String(Math.abs(Math.round(signature))).slice(-6).padStart(6, "0"),
      onsetSpreadMs: Math.round(entranceSpread),
      durationSpreadMs: Math.round(durationBalance),
      tempoError,
      sustainedRatio: Number(sustainedRatio.toFixed(2)),
      pitchInstability: Number(pitchInstability.toFixed(1)),
      pitchConfidence: Number(pitchConfidence.toFixed(2)),
      timingOffsetMs: comparison.timingOffsetMs,
      audio: audioStats
    },
    issues
  };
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

function feedbackLevel(average) {
  if (average >= 85) return "listo para avanzar";
  if (average >= 72) return "aprobable con refuerzo";
  if (average >= 55) return "repetir con foco";
  return "regrabar desde mas lento";
}

function strongestScore(scores) {
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] || "tiempo";
}

function weakestScore(scores) {
  return Object.entries(scores).sort((a, b) => a[1] - b[1])[0]?.[0] || "tiempo";
}

function firstWrongNotePair(analysis) {
  return analysis.comparison?.pairs?.find((pair) => pair.expectedNote && !pair.noteCorrect) || null;
}

function evidenceForWeakness(weakestName, analysis) {
  const metrics = analysis.metrics || {};
  if (!analysis.notes?.length && !analysis.detectedNotes?.length) {
    return "La deteccion no encontro notas estables; antes de corregir musicalmente conviene mejorar la toma.";
  }
  if (weakestName === "Notas") {
    const wrong = firstWrongNotePair(analysis);
    if (wrong) return `La primera diferencia aparece en la nota ${wrong.index + 1}: esperaba ${wrong.expectedNote} y salio ${wrong.detectedNote || "sin nota clara"}.`;
    if (analysis.comparison?.missingNotes) return `Faltan ${analysis.comparison.missingNotes} ataques respecto del ejercicio.`;
    if (analysis.comparison?.extraNotes) return `Hay ${analysis.comparison.extraNotes} ataques extra que ensucian la lectura.`;
  }
  if (weakestName === "Tiempo" || weakestName === "Groove" || weakestName === "Consistencia") {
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
  if (!analysis.notes?.length && !analysis.detectedNotes?.length) {
    return "Regraba 15 segundos cerca del microfono, una nota por vez, con el metronomo audible solo si no tapa al bajo.";
  }
  if (weakestName === "Notas") {
    const wrong = firstWrongNotePair(analysis);
    const noteText = wrong?.expectedNote ? ` Arranca aislando ${wrong.expectedNote} antes de tocar la frase completa.` : "";
    return `Toca la secuencia sin metronomo una vez diciendo el nombre de cada nota, despues repetila a ${targetTempo} BPM.${noteText}`;
  }
  if (weakestName === "Tiempo" || weakestName === "Groove" || weakestName === "Consistencia") {
    return `Practica cuatro vueltas a ${targetTempo} BPM marcando el pie en negras. Si una entrada cae tarde, no pares: volve al siguiente pulso.`;
  }
  if (weakestName === "Duracion") {
    return "Toca cada nota y apagala exactamente antes del siguiente pulso. Busca finales cortos y parejos antes de subir velocidad.";
  }
  if (weakestName === "Limpieza") {
    return "Toca mas lento usando muting: apoya la mano derecha en la cuerda grave vecina y libera presion de la izquierda apenas termina cada nota.";
  }
  return `Repite el ejercicio a ${targetTempo} BPM y graba una toma sin detenerte.`;
}

function nextStepForFeedback(average, weakestName, lesson, analysis) {
  if (!analysis.notes?.length && !analysis.detectedNotes?.length) {
    return "Regraba una toma corta y clara antes de enviarla al profesor.";
  }
  if (average >= 85) return "Podes avanzar de clase; guarda una toma lenta como referencia de sonido limpio.";
  if (average >= 72) return `Antes de avanzar, hace una pasada extra enfocada solo en ${weakestName.toLowerCase()}.`;
  return `Repeti la entrega a ${Math.max(40, lesson.tempo - 10)} BPM y compara la tabla nota por nota.`;
}

function buildFeedbackText({ mainProblem, evidence, correction, nextStep, positive, level }) {
  return `
    <strong>Estado:</strong> ${level}.<br>
    <strong>Lo mejor:</strong> ${positive}.<br>
    <strong>Principal punto a corregir:</strong> ${mainProblem}.<br>
    <strong>Evidencia:</strong> ${evidence}<br>
    <strong>Correccion recomendada:</strong> ${correction}<br>
    <strong>Siguiente paso:</strong> ${nextStep}
  `;
}

function buildFeedbackContext(lesson, analysis) {
  const scores = analysis.scores;
  const weakestName = weakestScore(scores);
  const average = scoreAverage(scores);
  const level = feedbackLevel(average);
  const positive = `${strongestScore(scores).toLowerCase()} fue lo mas solido de la toma`;
  const evidence = evidenceForWeakness(weakestName, analysis);
  const correction = correctionForWeakness(weakestName, lesson, analysis);
  const nextStep = nextStepForFeedback(average, weakestName, lesson, analysis);
  return {
    average,
    level,
    mainProblem: weakestName.toLowerCase(),
    positive,
    evidence,
    correction,
    nextStep,
    teacherEscalation: average < 55 || analysis.issues?.some((issue) => issue.includes("No se detectaron notas claras"))
  };
}

function localFeedback(lesson, analysis) {
  const context = buildFeedbackContext(lesson, analysis);
  return {
    average: context.average,
    text: buildFeedbackText(context),
    source: "local",
    teacherEscalation: context.teacherEscalation
  };
}

async function generateGroqFeedback(lesson, analysis) {
  const context = buildFeedbackContext(lesson, analysis);
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${process.env.GROQ_API_KEY}` },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        temperature: 0.2,
        messages: [
          { role: "system", content: "Sos un profesor de bajo electrico. Devolve feedback breve, concreto y accionable para un alumno principiante. Usa solo las metricas y el contexto recomendado. No incluyas HTML, markdown ni metricas inventadas." },
          { role: "user", content: JSON.stringify({ lesson, analysis, recommendedContext: context }) }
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
    const fallback = process.env.OPENAI_API_KEY ? await generateOpenAIFeedback(lesson, analysis) : localFeedback(lesson, analysis);
    fallback.text += `<br><strong>Nota:</strong> Groq no respondio, se uso ${fallback.source === "openai" ? "OpenAI" : "feedback local"}.`;
    return fallback;
  }
}

async function generateOpenAIFeedback(lesson, analysis) {
  const context = buildFeedbackContext(lesson, analysis);
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        input: [
          { role: "system", content: "Sos un profesor de bajo electrico. Devolve feedback breve, concreto y accionable para un alumno principiante. Usa solo las metricas y el contexto recomendado. No incluyas HTML, markdown ni metricas inventadas." },
          { role: "user", content: JSON.stringify({ lesson, analysis, recommendedContext: context }) }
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
    const fallback = localFeedback(lesson, analysis);
    fallback.text += `<br><strong>Nota:</strong> OpenAI no respondio, se uso feedback local.`;
    return fallback;
  }
}

async function generateFeedback(lesson, analysis) {
  if (process.env.GROQ_API_KEY) return generateGroqFeedback(lesson, analysis);
  if (process.env.OPENAI_API_KEY) return generateOpenAIFeedback(lesson, analysis);
  return localFeedback(lesson, analysis);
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
  const wavPath = join(UPLOAD_DIR, `${uploadId}.wav`);
  const body = await readRequestBody(request);
  await writeFile(inputPath, body);
  const audioPath = await persistAnalyzedAudio({ actor, uploadId, extension, body, contentType });
  if (extension === ".wav") await writeFile(wavPath, body);
  else await convertToWav(inputPath, wavPath);
  const points = await detectPitch(wavPath);
  const onsets = await detectOnsets(wavPath);
  const audioStats = await detectAudioStats(wavPath);
  const notes = segmentNotesByOnsets(points, onsets);
  const analysis = {
    ...scoreAnalysis(lesson, notes, points, onsets, audioStats),
    lessonTempo: lesson.tempo,
    clientTakeId,
    notes: notes.slice(0, 80),
    sampleCount: points.length
  };
  analysis.metrics.clientTakeId = clientTakeId;
  const feedback = await generateFeedback(lesson, analysis);
  if (EFFECTIVE_SUPABASE) {
    await Promise.all([
      unlink(inputPath).catch(() => {}),
      extension === ".wav" ? Promise.resolve() : unlink(wavPath).catch(() => {})
    ]);
  } else if (extension !== ".wav") {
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
    const body = await readJsonBody(request);
    const name = String(body.name || "").trim();
    const role = body.role === "teacher" ? "teacher" : "student";
    if (!name) {
      sendJson(response, 400, { error: "Falta el nombre del usuario" });
      return;
    }
    const user = {
      id: randomUUID(),
      name,
      role,
      created_at: new Date().toISOString()
    };
    await supabaseRequest("POST", "/rest/v1/profiles", {
      headers: { "content-type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify(user)
    });
    if (role === "student") {
      await supabaseRequest("POST", "/rest/v1/student_progress", {
        headers: { "content-type": "application/json", Prefer: "return=representation,resolution=merge-duplicates" },
        query: { on_conflict: "student_id" },
        body: JSON.stringify({ student_id: user.id, approved: [], current_lesson: 0, updated_at: new Date().toISOString() })
      });
    }
    sendJson(response, 201, { user: { id: user.id, name: user.name, role: user.role }, bootstrap: await loadSupabaseBootstrap(user.id) });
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

createServer(async (request, response) => {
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
}).listen(PORT, () => {
  console.log(`Bajo Coach IA disponible en http://127.0.0.1:${PORT}`);
});

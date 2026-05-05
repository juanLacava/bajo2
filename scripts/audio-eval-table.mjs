import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const { lessons } = await import("../shared/lessons.js");
import {
  buildSyntheticWav,
  syntheticEventsForLesson,
  analyzeSyntheticLesson
} from "./synthetic-audio-helpers.mjs";

// ─── terminal colors (solo si TTY) ────────────────────────────────────────────
const isTTY = process.stdout.isTTY;
const GREEN  = isTTY ? "\x1b[32m" : "";
const YELLOW = isTTY ? "\x1b[33m" : "";
const RED    = isTTY ? "\x1b[31m" : "";
const DIM    = isTTY ? "\x1b[2m"  : "";
const RESET  = isTTY ? "\x1b[0m"  : "";

function hasAubio() {
  const r = spawnSync("aubio", ["pitch", "--help"], { stdio: "ignore" });
  return r.status === 0 || r.status === 1;
}

if (!hasAubio()) {
  console.error("aubio no encontrado. Instala aubio para correr el análisis de audio.");
  process.exit(1);
}

// ─── tabla helpers ─────────────────────────────────────────────────────────────
const TITLE_W = 30;
const SCORE_W = 3;

function clip(str, width) {
  if (str.length <= width) return str;
  return str.slice(0, width - 1) + "…";
}

function p(val, w) { return String(val).padStart(w); }
function pl(val, w) { return String(val).padEnd(w); }

function stripPrefix(title) {
  return title.replace(/^Clase\s+\d+:\s*/i, "");
}

// Thresholds: what each take type should score to be considered "OK"
const PASS = {
  reference:    (avg, notas) => avg >= 85 && notas >= 90,
  intermediate: (avg, notas) => avg >= 40 && avg < 90 && notas >= 35,
  wrong:        (avg, notas) => avg <= 40 && notas <= 35
};

function indicator(kind, avg, notas) {
  if (PASS[kind](avg, notas)) return `${GREEN}✓${RESET}`;
  if (kind === "wrong" && (avg > 40 || notas > 35)) return `${RED}!${RESET}`;
  if (kind === "reference" && avg < 85) return `${RED}!${RESET}`;
  return `${YELLOW}~${RESET}`;
}

function formatTake(result, kind) {
  const { scores, average } = result;
  const ind = indicator(kind, average, scores.Notas);
  return `${p(scores.Notas, SCORE_W)} ${p(scores.Tiempo, SCORE_W)} ${p(scores.Limpieza, SCORE_W)} ${p(average, SCORE_W)} ${ind}`;
}

// ─── ancho de columna por grupo de toma ───────────────────────────────────────
//   "Not Tpo Lmp Avg ✓"  =  3+1+3+1+3+1+3+1+1 = 17 chars visibles (sin ANSI)
//   Entre grupos: 3 espacios

const SEP = "   ";

function printHeader() {
  const title_tempo = pl("", TITLE_W + 6);
  const h = `${DIM}Not Tpo Lmp Avg${RESET}`;
  console.log(`\n  ${pl("#", 2)}  ${pl("Clase", TITLE_W)}  ${pl("♩", 3)}  ${h}${SEP}${h}${SEP}${h}`);
  const line = "─".repeat(TITLE_W + 6) + "─".repeat((17 + SEP.length) * 3 - SEP.length + 2);
  console.log(`  ${line}`);
  void title_tempo;
}

function printGroupHeader() {
  const pad = " ".repeat(TITLE_W + 6 + 4);
  const ref = pl(`${DIM}REFERENCIA${RESET}`, 17 + SEP.length);
  const med = pl(`${DIM}INTERMEDIO${RESET}`, 17 + SEP.length);
  const bad = pl(`${DIM}MALO${RESET}`, 17);
  console.log(`     ${pad}${ref}${med}${bad}`);
}

function printRow(index, lesson, ref, med, bad) {
  const num   = p(index + 1, 2);
  const title = pl(clip(stripPrefix(lesson.title), TITLE_W), TITLE_W);
  const tempo = p(lesson.tempo, 3);
  const refStr = formatTake(ref, "reference");
  const medStr = formatTake(med, "intermediate");
  const badStr = formatTake(bad, "wrong");
  console.log(`  ${num}  ${title}  ${tempo}  ${refStr}${SEP}${medStr}${SEP}${badStr}`);
}

// ─── main ─────────────────────────────────────────────────────────────────────
console.log(`\nEVALUACIÓN SINTÉTICA — ${lessons.length} clases × 3 tomas`);
console.log(`${DIM}Ref: partitura perfecta  |  Med: ~70% notas correctas, tiempo irregular  |  Mal: notas erróneas + ruido${RESET}`);

printGroupHeader();
printHeader();

const directory = await mkdtemp(join(tmpdir(), "bajo-eval-"));
const summary = [];
let passRef = 0, passMed = 0, passBad = 0;

try {
  for (const [index, lesson] of lessons.entries()) {
    const durationSeconds = Math.max(
      ...lesson.expectedPattern.map((e) => (e.startBeat + e.durationBeats) * (60 / lesson.tempo))
    ) + 0.75;

    const paths = {
      reference:    join(directory, `l${index + 1}-ref.wav`),
      intermediate: join(directory, `l${index + 1}-med.wav`),
      wrong:        join(directory, `l${index + 1}-bad.wav`)
    };

    await writeFile(paths.reference,    buildSyntheticWav(syntheticEventsForLesson(lesson, "reference"),    durationSeconds));
    await writeFile(paths.intermediate, buildSyntheticWav(syntheticEventsForLesson(lesson, "intermediate"), durationSeconds, { noise: 0.001 }));
    await writeFile(paths.wrong,        buildSyntheticWav(syntheticEventsForLesson(lesson, "wrong"),        durationSeconds, { noise: 0.012, rough: true }));

    const [ref, med, bad] = await Promise.all([
      analyzeSyntheticLesson(lesson, paths.reference),
      analyzeSyntheticLesson(lesson, paths.intermediate),
      analyzeSyntheticLesson(lesson, paths.wrong)
    ]);

    printRow(index, lesson, ref, med, bad);
    summary.push({ lesson: index + 1, title: lesson.title, reference: ref, intermediate: med, wrong: bad });

    if (PASS.reference(ref.average, ref.scores.Notas))         passRef++;
    if (PASS.intermediate(med.average, med.scores.Notas))      passMed++;
    if (PASS.wrong(bad.average, bad.scores.Notas))             passBad++;
  }
} finally {
  await rm(directory, { recursive: true, force: true });
}

// ─── resumen ──────────────────────────────────────────────────────────────────
const total = lessons.length;
const line  = "─".repeat(TITLE_W + 6 + (17 + SEP.length) * 3 - SEP.length + 2);
console.log(`  ${line}`);

function passColor(n, t) {
  if (n === t) return `${GREEN}${n}/${t}${RESET}`;
  if (n >= t * 0.8) return `${YELLOW}${n}/${t}${RESET}`;
  return `${RED}${n}/${t}${RESET}`;
}

console.log(
  `\nResultado (✓ = cumple umbral):` +
  `  Referencia ≥85  ${passColor(passRef, total)}` +
  `   Intermedio 40-89  ${passColor(passMed, total)}` +
  `   Malo ≤40  ${passColor(passBad, total)}\n`
);

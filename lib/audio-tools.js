import { spawn } from "node:child_process";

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

async function convertToWav(inputPath, outputPath, { preprocess = true, filter = "" } = {}) {
  const args = ["-y", "-i", inputPath, "-ac", "1", "-ar", "44100", "-vn"];
  if (preprocess && filter) {
    args.push("-af", filter);
  }
  args.push(outputPath);
  await runCommand("ffmpeg", args);
}

function parsePitchOutput(stdout) {
  return stdout
    .trim()
    .split("\n")
    .map((line) => {
      const [time, frequency] = line.trim().split(/\s+/).map(Number);
      return { time, frequency };
    })
    .filter((point) => Number.isFinite(point.time) && point.frequency >= 40 && point.frequency <= 500);
}

async function detectPitch(wavPath) {
  const { stdout } = await runCommand("aubio", ["pitch", "-i", wavPath, "-u", "Hz", "-m", "schmitt", "-s", "-60"]);
  return parsePitchOutput(stdout);
}

function mergeTimes(times, toleranceSeconds = 0.055) {
  const sorted = times.filter((time) => Number.isFinite(time) && time >= 0).sort((a, b) => a - b);
  const merged = [];
  for (const time of sorted) {
    const previous = merged.at(-1);
    if (previous !== undefined && Math.abs(time - previous) <= toleranceSeconds) {
      merged[merged.length - 1] = Number(((previous + time) / 2).toFixed(6));
    } else {
      merged.push(Number(time.toFixed(6)));
    }
  }
  return merged;
}

function parseAubioTimes(stdout) {
  return stdout
    .trim()
    .split("\n")
    .map((line) => Number(line.trim().split(/\s+/)[0]))
    .filter((time) => Number.isFinite(time) && time >= 0);
}

async function detectOnsetsWithMethod(wavPath, method, threshold = null) {
  try {
    const args = ["onset", "-i", wavPath, "-m", method, "-s", "-60", "-M", "80ms"];
    if (threshold !== null) args.push("-t", String(threshold));
    const { stdout } = await runCommand("aubio", args);
    return parseAubioTimes(stdout);
  } catch {
    return [];
  }
}

async function detectNoteOnsets(wavPath) {
  try {
    const { stdout } = await runCommand("aubio", ["notes", "-i", wavPath, "-s", "-60", "-d", "10", "-T", "seconds"]);
    return parseAubioTimes(stdout);
  } catch {
    return [];
  }
}

async function detectOnsets(wavPath) {
  const sources = await Promise.all([
    detectOnsetsWithMethod(wavPath, "default"),
    detectOnsetsWithMethod(wavPath, "hfc"),
    detectOnsetsWithMethod(wavPath, "complex"),
    detectOnsetsWithMethod(wavPath, "specflux"),
    detectNoteOnsets(wavPath)
  ]);
  return mergeTimes(sources.flat(), 0.065);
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
      clipped: Number.isFinite(maxVolumeDb) ? maxVolumeDb > -0.2 : false,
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

export {
  convertToWav,
  detectAudioStats,
  detectOnsets,
  detectPitch,
  parseAubioTimes,
  parsePitchOutput,
  runCommand
};

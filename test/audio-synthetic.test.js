import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";

process.env.DEMO_MODE = "true";
process.env.AUDIO_PREPROCESS = "false";

const { __testing } = await import("../server.js");

const { detectPitch, frequencyToPitch } = __testing;

function hasCommand(command, args = ["--help"]) {
  const result = spawnSync(command, args, { stdio: "ignore" });
  return result.status === 0 || result.status === 1;
}

function writeAscii(buffer, offset, text) {
  for (let index = 0; index < text.length; index += 1) {
    buffer.writeUInt8(text.charCodeAt(index), offset + index);
  }
}

function buildSineWav({ frequency, durationSeconds = 1.2, sampleRate = 44100, amplitude = 0.35 }) {
  const sampleCount = Math.floor(durationSeconds * sampleRate);
  const dataBytes = sampleCount * 2;
  const buffer = Buffer.alloc(44 + dataBytes);
  writeAscii(buffer, 0, "RIFF");
  buffer.writeUInt32LE(36 + dataBytes, 4);
  writeAscii(buffer, 8, "WAVE");
  writeAscii(buffer, 12, "fmt ");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  writeAscii(buffer, 36, "data");
  buffer.writeUInt32LE(dataBytes, 40);

  for (let index = 0; index < sampleCount; index += 1) {
    const envelope = Math.min(1, index / 600, (sampleCount - index) / 1200);
    const sample = Math.sin((2 * Math.PI * frequency * index) / sampleRate) * amplitude * envelope;
    buffer.writeInt16LE(Math.round(sample * 32767), 44 + index * 2);
  }
  return buffer;
}

test("detectPitch reads a synthetic E2 bass note", { skip: !hasCommand("aubio", ["pitch", "--help"]) }, async () => {
  const directory = await mkdtemp(join(tmpdir(), "bajo-audio-test-"));
  const wavPath = join(directory, "e2.wav");
  try {
    await writeFile(wavPath, buildSineWav({ frequency: 82.4069 }));

    const points = await detectPitch(wavPath);
    const stable = points.filter((point) => point.time > 0.15 && point.time < 1.0);
    const averageFrequency = stable.reduce((sum, point) => sum + point.frequency, 0) / stable.length;
    const pitch = frequencyToPitch(averageFrequency);

    assert.ok(stable.length > 20);
    assert.equal(pitch.note, "E2");
    assert.ok(Math.abs(averageFrequency - 82.4069) < 3);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

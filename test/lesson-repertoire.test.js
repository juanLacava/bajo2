import assert from "node:assert/strict";
import test from "node:test";

import { alphaTabRepertoireData, lessons } from "../shared/lessons.js";

test("each lesson exposes three AlphaTab practice song suggestions", () => {
  assert.equal(lessons.length, 22);

  for (const lesson of lessons) {
    assert.ok(lesson.song, `${lesson.title} debe tener song`);
    assert.equal(lesson.song.songs.length, 3, lesson.title);
    assert.ok(lesson.song.songs.every((s) => typeof s === "string" && s.length > 0), `${lesson.title} songs must be non-empty strings`);
    assert.ok(typeof lesson.song.style === "string" && lesson.song.style.length > 0, `${lesson.title} style must be non-empty`);
  }
});

test("AlphaTab repertoire mirrors the per-lesson song suggestions", () => {
  const items = alphaTabRepertoireData.flatMap((block) => block.items);

  assert.equal(items.length, lessons.length);

  items.forEach((item, index) => {
    assert.deepEqual(item.songs, lessons[index].song.songs);
  });
});

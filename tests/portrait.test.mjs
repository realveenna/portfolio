import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  extent,
  samplePortrait,
  updateParticle,
} from "../app/playground/portrait/particles.ts";
import { portraitSettings as settings } from "../app/playground/portrait/config.ts";

test("the playground luminance asset matches the approved photograph's derivative", async () => {
  const asset = new URL("../app/playground/portrait/portrait-luminance.png", import.meta.url);
  const digest = createHash("sha256").update(await readFile(asset)).digest("hex");
  assert.equal(digest, "93cc6fd16a4e81477c6d3c8eb563ac0ee576c9952a43fa3a7f70b8eca9235421");
});

test("particle settings never modify the input pixels", () => {
  const data = new Uint8ClampedArray(32 * 32 * 4).fill(196);
  const original = data.slice();
  const image = { data, width: 32, height: 32 };
  for (const density of [60, 108]) {
    samplePortrait(image, density, { ...settings, density, spacing: 3, brightness: 120 });
    assert.deepEqual(data, original);
  }
});

test("sampling is repeatable and excludes transparent pixels", () => {
  const width = 72;
  const height = 48;
  const data = new Uint8ClampedArray(width * height * 4).fill(255);
  // Only the left third is opaque. Keep the hidden RGB just as bright.
  for (let i = 0; i < width * height; i++) {
    if (i % width >= width / 3) data[i * 4 + 3] = 0;
  }
  const sample = () => samplePortrait({ width, height, data }, 64, settings);
  const cloud = sample();
  assert.deepEqual(sample(), cloud);
  assert.ok(cloud.particles.length > 0);
  assert.ok(cloud.particles.every(point => point.homeX < extent / 2));

  const points = new Set(cloud.particles);
  assert.ok(cloud.links.length > 0);
  for (const { from, to, length } of cloud.links) {
    assert.ok(points.has(from) && points.has(to) && from !== to);
    assert.equal(length, Math.hypot(to.homeX - from.homeX, to.homeY - from.homeY));
  }
});

test("narrow cover sampling preserves dot diameter relative to the sampling pitch", () => {
  const image = { width: 1, height: 1, data: new Uint8ClampedArray(4) };
  const full = samplePortrait(image, settings.density, settings);
  const narrow = samplePortrait(image, 178, settings);
  assert.equal(full.sizeScale, 1);
  assert.equal(narrow.sizeScale * 178, settings.density);
});

const resting = {
  x: 200, homeX: 200, y: 240, homeY: 240,
  alpha: 0.8, opacity: 0.8, response: 1,
  start: 0.25, span: 0.5, progress: 1,
};

test("construction grows and fades points in before they respond to hover", () => {
  const point = { ...resting };
  const pointer = { x: point.x - 10, y: point.y };
  for (const [time, progress] of [[0, 0], [0.5, 0.5], [0.75, 1]]) {
    updateParticle(point, time, 16, pointer, null, settings);
    assert.equal(point.progress, progress);
    assert.equal(point.opacity, point.alpha * progress);
    assert.equal(point.x, point.homeX);
  }
});

test("hover displaces and dims only nearby points, then settles exactly", () => {
  const point = { ...resting };
  const pointer = { x: point.x - 2 * settings.radius, y: point.y };
  assert.equal(updateParticle(point, 1, 16, pointer, null, settings), false);
  assert.deepEqual(point, resting);

  pointer.x = point.x - settings.radius / 4;
  assert.equal(updateParticle(point, 1, 16, pointer, null, settings), true);
  assert.ok(point.x > point.homeX && point.opacity < point.alpha);
  const displacedX = point.x;
  assert.equal(updateParticle(point, 1, 16, null, null, settings), true);
  assert.ok(point.homeX < point.x && point.x < displacedX);

  let moving = true;
  for (let frame = 0; moving && frame < 180; frame++) {
    moving = updateParticle(point, 1, 16, null, null, settings);
  }
  assert.equal(moving, false);
  assert.deepEqual(point, resting);
});

test("a ripple reaches distant points as its ring expands and expires", () => {
  const ripple = { x: resting.x, y: resting.y - settings.radius, age: 0 };
  const point = { ...resting };
  assert.equal(updateParticle(point, 1, 16, null, ripple, settings), false);
  ripple.age = 0.4;
  assert.equal(updateParticle(point, 1, 16, null, ripple, settings), true);
  assert.ok(point.y > point.homeY && point.opacity < point.alpha);
  ripple.age = 1;
  assert.equal(updateParticle({ ...resting }, 1, 16, null, ripple, settings), false);
});

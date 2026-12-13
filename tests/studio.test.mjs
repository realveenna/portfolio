import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSettings, portraitSettings as defaults, presets } from "../app/playground/portrait/config.ts";
import { samplePortrait, updateParticle, timeAssembly } from "../app/playground/portrait/particles.ts";
import { Wake } from "../app/playground/portrait/interaction.ts";

const source = { width: 64, height: 64, data: new Uint8ClampedArray(64 * 64 * 4).fill(255) };
const sample = overrides => samplePortrait(source, 80, { ...defaults, ...overrides });

test("Cinematic keeps portrait interaction separate from the background ripple", () => {
  const { strength, dissolution, ripple, smokeRipple } = presets.Cinematic;
  assert.deepEqual({ strength, dissolution, ripple, smokeRipple },
    { strength: 5, dissolution: 2, ripple: 5, smokeRipple: 32 });
});

test("all studio presets round-trip without losing their seeds or numeric settings", () => {
  for (const preset of Object.values(presets)) {
    assert.deepEqual(parseSettings(JSON.parse(JSON.stringify(preset))), preset);
  }
});

test("legacy presets gain refinement defaults while keeping their own settings", () => {
  const original = { ...presets.Cinematic, seed: 726, swirl: 14 };
  const fields = ["faceContrast", "featureBrightness", "peripheral", "turbulence", "diffusion", "decayMs"];
  for (const key of fields) delete original[key];
  const result = parseSettings(original);
  assert.equal(result.seed, 726);
  assert.equal(result.swirl, 14);
  for (const key of fields) assert.equal(result[key], defaults[key]);
  assert.throws(() => parseSettings({ ...original, decayMs: 0 }));
});

test("feature sampling moves the existing budget towards facial contours", () => {
  const original = sample({ count: 2300 });
  const refined = sample({ count: 2300, emphasis: 85, peripheral: 65 });
  const facialCount = cloud => cloud.particles.filter(p => p.face > .6).length;
  assert.equal(refined.particles.length, original.particles.length);
  assert.ok(facialCount(refined) > facialCount(original));
  assert.ok(refined.links.every(({ from, to }) => from.face <= .18 && to.face <= .18));
});

test("a wake follows velocity, stays local and settles without further input", () => {
  const wake = new Wake(960, 640);
  function offsetAt(x) {
    const point = { x, y: 320 };
    wake.offset(point, 1);
    return point.x - x;
  }
  wake.push(480, 320, 0, 0, 40);
  assert.equal(wake.active, false);
  wake.push(480, 320, 90, 0, 40);
  const slow = offsetAt(480);
  assert.ok(slow > 0);
  wake.clear();
  wake.push(480, 320, -900, 0, 40);
  const fast = offsetAt(480);
  assert.ok(fast < -slow);
  assert.equal(offsetAt(10), 0);
  wake.decay(.4, 600);
  assert.ok(offsetAt(480) > fast && offsetAt(480) < 0);
  wake.decay(6, 600);
  assert.equal(wake.active, false);
  assert.equal(offsetAt(480), 0);
  wake.push(480, 320, 0, 0, 32, true);
  assert.notEqual(offsetAt(480), 0);
  wake.decay(6, 600);
  assert.equal(wake.active, false);
});

test("import rejects incomplete, unknown and unsafe settings", () => {
  for (const values of [
    { version: 2 }, { seed: -1 }, { density: Infinity }, { count: 1e9 },
    { minSize: 4, maxSize: 1 }, { force: "unknown" }, { unexpected: true },
    { spacing: .11 }, { radius: undefined }, { opacity: "12" },
  ]) assert.throws(() => parseSettings({ ...defaults, ...values }));
});

test("thinning respects spacing, budget and repeatable distribution", () => {
  const options = { spacing: 8, count: 500, connections: 0 };
  const { particles, links } = sample(options);
  assert.equal(particles.length, options.count);
  assert.equal(links.length, 0);
  assert.deepEqual(particles, sample(options).particles);
  assert.notDeepEqual(particles[0], sample({ ...options, seed: 42 }).particles[0]);
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    for (let j = 0; j < i; j++) {
      const q = particles[j];
      assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= options.spacing);
    }
  }
});

test("mesh respects distance and directional timing can change without resampling", () => {
  const { particles, links } = sample({ connections: 90, distance: 18 });
  assert.ok(links.length && links.every(link => link.length <= 18));
  const point = particles.find(p => p.homeY < 60);
  const timing = { ...defaults, assemblyRandomness: 0, stagger: 50 };
  timeAssembly([point], { ...timing, direction: "Top down" });
  const first = point.start;
  timeAssembly([point], { ...timing, direction: "Bottom up" });
  assert.ok(point.start > first);
});

test("attraction reverses displacement, dissolution and ripple can be disabled", () => {
  const point = sample({ count: 500 }).particles[0];
  point.opacity = point.alpha;
  const pointer = { x: point.homeX - 20, y: point.homeY };
  const settings = { ...defaults, force: "Attract", dissolution: 0, ripple: 0 };
  assert.equal(updateParticle(point, 1, 16, null, { ...pointer, age: .1 }, settings), false);
  updateParticle(point, 1, 16, pointer, null, settings);
  assert.ok(point.x < point.homeX);
  assert.equal(point.opacity, point.alpha);
});

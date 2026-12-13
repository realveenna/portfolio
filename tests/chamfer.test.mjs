import assert from "node:assert/strict";
import { test } from "node:test";
import { chamferPath } from "../design-system/utilities/chamfer.ts";

test("the two outer cuts stay 12px across button sizes and stroke widths", () => {
  for (const [width, height, stroke] of [[44, 44, 1], [168, 48, 2], [243.5, 56, 1.5]]) {
    const path = chamferPath(width, height, 12, stroke);
    assert.equal(path.replace(/[\d. ]/g, ""), "MHVLHVZ");
    const [topX, top, right, rightY, bottomX, bottom, left, leftY] =
      path.match(/[\d.]+/g).map(Number);
    const inset = stroke / 2;
    assert.deepEqual([top, width - right, height - bottom, left], Array(4).fill(inset));

    // The diagonal's outer edge sits half a stroke beyond its centre line.
    const offset = Math.SQRT2 * inset;
    for (const intercept of [
      topX + top,
      left + leftY,
      width - right + height - rightY,
      width - bottomX + height - bottom,
    ]) {
      assert.ok(Math.abs(intercept - offset - 12) < 1e-9);
    }
  }
});

test("empty or negative dimensions produce no perimeter", () => {
  for (const [width, height] of [[0, 44], [44, 0], [-1, 44], [44, -1]]) {
    assert.equal(chamferPath(width, height, 12, 1), "");
  }
});

test("clamps extreme cuts and strokes inside the shorter side", () => {
  assert.equal(chamferPath(20, 8, 99, 2), "M7 1 H19 V1 L13 7 H1 V7 Z");
  assert.equal(chamferPath(8, 20, 12, 99), "M4 4 H4 V16 L4 16 H4 V4 Z");
  assert.equal(chamferPath(20, 8, -2, -1), "M0 0 H20 V8 L20 8 H0 V0 Z");
});

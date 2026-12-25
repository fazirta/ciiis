import { describe, expect, test } from "vitest";
import { findHoles, holesToSlots } from "@/lib/render/holes";

const [W, H] = [100, 300];
type Box = [x: number, y: number, w: number, h: number];

function overlay(...holes: Box[]) {
  const alpha = new Uint8ClampedArray(W * H * 4).fill(255);
  for (const [x, y, w, h] of holes)
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) alpha[(j * W + i) * 4 + 3] = 0;
  return holesToSlots(findHoles(alpha, W, H), W, H, 200);
}

describe("finding the photo holes in an uploaded frame", () => {
  test("orders them top to bottom, then left to right", () => {
    const slots = overlay([10, 200, 80, 70], [52, 10, 38, 80], [10, 12, 38, 80]);
    expect(slots.map((s) => [Math.round(s.x / 20), Math.round(s.y / 200)])).toEqual([
      [1, 0],
      [5, 0],
      [1, 2],
    ]);
    expect(slots.map((s) => s.photo)).toEqual([0, 1, 2]);
  });

  test("grows each hole a little to avoid gaps", () => {
    const [s] = overlay([20, 50, 60, 100]);
    expect(s.x).toBeLessThan(40);
    expect(s.x + s.w).toBeGreaterThan(160);
  });

  test("ignores small specks", () => {
    expect(overlay([10, 10, 80, 80], [50, 200, 4, 4])).toHaveLength(1);
  });

  test("ignores transparent margins", () => {
    expect(overlay([0, 0, 100, 20], [10, 60, 80, 90])).toHaveLength(1);
  });

  test("finds nothing in a solid image", () => {
    expect(overlay()).toEqual([]);
  });
});

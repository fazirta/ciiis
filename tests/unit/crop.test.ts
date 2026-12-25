import { describe, expect, test } from "vitest";
import { moveCrop } from "@/components/editor/photo-layer";
import { cropArea, CENTERED } from "@/lib/render/strip";

const photo = { w: 1600, h: 1200 };
const slot = { w: 176, h: 125 };

describe("cropping a photo", () => {
  test("stays centered until it is moved", () => {
    const a = cropArea(photo.w, photo.h, slot.w, slot.h, CENTERED);
    expect(a.x * 2 + a.w).toBeCloseTo(photo.w);
    expect(a.y * 2 + a.h).toBeCloseTo(photo.h);
    expect(a.w / a.h).toBeCloseTo(slot.w / slot.h);
  });

  test("never leaves the photo", () => {
    for (const x of [-1, 0, 1])
      for (const y of [-1, 0, 1])
        for (const s of [1, 1.7, 3]) {
          const a = cropArea(photo.w, photo.h, slot.w, slot.h, { x, y, s });
          expect(a.x).toBeGreaterThanOrEqual(-1e-6);
          expect(a.y).toBeGreaterThanOrEqual(-1e-6);
          expect(a.x + a.w).toBeLessThanOrEqual(photo.w + 1e-6);
          expect(a.y + a.h).toBeLessThanOrEqual(photo.h + 1e-6);
        }
  });

  test("follows the finger one to one", () => {
    const initial = { x: 0, y: 0, s: 2 };
    const crop = moveCrop(photo, slot, initial, 20, 0);
    const before = cropArea(photo.w, photo.h, slot.w, slot.h, initial);
    const after = cropArea(photo.w, photo.h, slot.w, slot.h, crop);
    expect(((before.x - after.x) * slot.w) / after.w).toBeCloseTo(20);
  });

  test("stops at the edges", () => {
    expect(moveCrop(photo, slot, { x: 0, y: 0, s: 2 }, 9999, -9999)).toEqual({ s: 2, x: -1, y: 1 });
  });
});

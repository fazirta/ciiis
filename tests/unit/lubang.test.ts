import { describe, expect, test } from "vitest";
import { cariLubang, susunLubang } from "@/lib/mesin/lubang";

const [W, H] = [100, 300];
type Kotak = [x: number, y: number, w: number, h: number];

function hamparan(...lubang: Kotak[]) {
  const alfa = new Uint8ClampedArray(W * H * 4).fill(255);
  for (const [x, y, w, h] of lubang)
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) alfa[(j * W + i) * 4 + 3] = 0;
  return susunLubang(cariLubang(alfa, W, H), W, H, 200);
}

describe("mencari lubang foto di frame unggahan", () => {
  test("urut dari atas ke bawah, lalu kiri ke kanan", () => {
    const slot = hamparan([10, 200, 80, 70], [52, 10, 38, 80], [10, 12, 38, 80]);
    expect(slot.map((s) => [Math.round(s.x / 20), Math.round(s.y / 200)])).toEqual([
      [1, 0],
      [5, 0],
      [1, 2],
    ]);
    expect(slot.map((s) => s.foto)).toEqual([0, 1, 2]);
  });

  test("lubangnya dilebihkan sedikit supaya tidak ada celah", () => {
    const [s] = hamparan([20, 50, 60, 100]);
    expect(s.x).toBeLessThan(40);
    expect(s.x + s.w).toBeGreaterThan(160);
  });

  test("bintik kecil diabaikan", () => {
    expect(hamparan([10, 10, 80, 80], [50, 200, 4, 4])).toHaveLength(1);
  });

  test("bagian bening di pinggir kertas bukan lubang foto", () => {
    expect(hamparan([0, 0, 100, 20], [10, 60, 80, 90])).toHaveLength(1);
  });

  test("gambar tanpa lubang tidak punya tempat foto", () => {
    expect(hamparan()).toEqual([]);
  });
});

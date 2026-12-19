import { describe, expect, test } from "vitest";
import { geserFoto } from "@/components/editor/lapisan-foto";
import { areaPotong, TENGAH } from "@/lib/mesin/strip";

const foto = { w: 1600, h: 1200 };
const slot = { w: 176, h: 125 };

describe("memotong foto", () => {
  test("tengah kalau belum digeser", () => {
    const a = areaPotong(foto.w, foto.h, slot.w, slot.h, TENGAH);
    expect(a.x * 2 + a.w).toBeCloseTo(foto.w);
    expect(a.y * 2 + a.h).toBeCloseTo(foto.h);
    expect(a.w / a.h).toBeCloseTo(slot.w / slot.h);
  });

  test("tidak pernah keluar dari foto", () => {
    for (const x of [-1, 0, 1])
      for (const y of [-1, 0, 1])
        for (const s of [1, 1.7, 3]) {
          const a = areaPotong(foto.w, foto.h, slot.w, slot.h, { x, y, s });
          expect(a.x).toBeGreaterThanOrEqual(-1e-6);
          expect(a.y).toBeGreaterThanOrEqual(-1e-6);
          expect(a.x + a.w).toBeLessThanOrEqual(foto.w + 1e-6);
          expect(a.y + a.h).toBeLessThanOrEqual(foto.h + 1e-6);
        }
  });

  test("foto mengikuti jari satu banding satu", () => {
    const awal = { x: 0, y: 0, s: 2 };
    const g = geserFoto(foto, slot, awal, 20, 0);
    const sebelum = areaPotong(foto.w, foto.h, slot.w, slot.h, awal);
    const sesudah = areaPotong(foto.w, foto.h, slot.w, slot.h, g);
    expect(((sebelum.x - sesudah.x) * slot.w) / sesudah.w).toBeCloseTo(20);
  });

  test("mentok di tepi", () => {
    expect(geserFoto(foto, slot, { x: 0, y: 0, s: 2 }, 9999, -9999)).toEqual({ s: 2, x: -1, y: 1 });
  });
});

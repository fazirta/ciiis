import { describe, expect, it, test } from "vitest";
import { FRAME_ACARA, isianDariAcara } from "@/lib/acara";
import { DAFTAR_FRAME, FRAME, isianAwal, type Frame } from "@/lib/frame";
import { gambarKustom, jumlahKustom, kustomBaru, TATA, type TataLetak } from "@/lib/kustom";

const TANGGAL = "29 Desember 2026";
const semua = Object.values(FRAME);
const gambar = (f: Frame, w = f.warna[0]) => f.buat(w, isianAwal(f, TANGGAL), { tanda: true });

describe.each(semua.map((f) => [f.id, f] as const))("frame %s", (_, f) => {
  test("semua foto ada di dalam kertas", () => {
    const g = gambar(f);
    for (const s of g.slot) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeGreaterThanOrEqual(0);
      expect(s.x + s.w).toBeLessThanOrEqual(g.w);
      expect(s.y + s.h).toBeLessThanOrEqual(g.h);
    }
  });

  test("jumlah foto cocok dengan yang dijanjikan", () => {
    expect(new Set(gambar(f).slot.map((s) => s.foto)).size).toBe(f.jumlah);
  });

  test("setiap warna menghasilkan gambar yang utuh", () => {
    for (const w of f.warna) {
      const g = gambar(f, w);
      expect(g.bawah + g.atas).not.toMatch(/undefined|NaN/);
    }
  });

  test("tulisan bawaan muat di kolomnya", () => {
    for (const i of f.isian) expect(i.awal.replace("{tanggal}", TANGGAL).length).toBeLessThanOrEqual(i.maks);
  });
});

test("daftar frame tidak dobel", () => {
  expect(new Set(DAFTAR_FRAME.map((f) => f.id)).size).toBe(DAFTAR_FRAME.length);
});

describe("tulisan dari nama acara", () => {
  test("nama dan keterangan masuk ke tempatnya", () => {
    expect(isianDariAcara("hajatan", "Rani & Dimas", "Bandung, 12 Juni 2027")).toEqual({
      nama: "Rani & Dimas",
      waktu: "Bandung, 12 Juni 2027",
    });
  });

  test("ikut kapital dan panjang maksimal framenya", () => {
    for (const id of FRAME_ACARA)
      for (const [k, v] of Object.entries(
        isianDariAcara(id, "Reuni akbar angkatan sembilan delapan", "Solo"),
      )) {
        const kolom = FRAME[id].isian.find((i) => i.id === k)!;
        expect(v.length).toBeLessThanOrEqual(kolom.maks);
        if (kolom.awal === kolom.awal.toUpperCase()) expect(v).toBe(v.toUpperCase());
      }
  });
});

describe("frame buatan sendiri", () => {
  it.each(Object.keys(TATA) as TataLetak[])("tata letak %s", (tata) => {
    const k = { ...kustomBaru(), tata };
    const g = gambarKustom(k, true);
    expect(g.slot).toHaveLength(jumlahKustom(k));
    for (const s of g.slot) expect(s.x + s.w <= g.w && s.y + s.h <= g.h).toBe(true);
  });
});

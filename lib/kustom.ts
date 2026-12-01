import { C, T } from "./seni/dasar";
import { logoKecil } from "./seni/merek";
import type { GambarFrame, Slot } from "./frame";

export type TataLetak = "strip4" | "strip3" | "kotak4" | "besar1" | "cerita3";
export type Pola = "polos" | "kotak" | "garis" | "titik" | "hati" | "bintang";

export type FrameKustom = {
  id: string;
  nama: string;
  dibuat: number;
  jenis: "susun" | "unggah";
  tata: TataLetak;
  kertas: string;
  warnaPola: string;
  pola: Pola;
  sudut: number;
  judul: string;
  kaki: string;
  teks: string;
  latar?: Blob;
  hamparan?: { gambar: Blob; w: number; h: number; slot: Slot[] };
};

type Kotak = { w: number; h: number; slot: Slot[]; judulY: number; kakiY: number };
const kolom = (n: number, x: number, y: number, w: number, h: number, jarak: number): Slot[] =>
  Array.from({ length: n }, (_, i) => ({ x, y: y + i * (h + jarak), w, h, foto: i }));

export const TATA: Record<TataLetak, { nama: string; jumlah: 1 | 3 | 4; kotak: Kotak }> = {
  strip4: {
    nama: "Strip 4 foto",
    jumlah: 4,
    kotak: { w: 200, h: 600, slot: kolom(4, 14, 48, 172, 118, 7), judulY: 34, kakiY: 566 },
  },
  strip3: {
    nama: "Strip 3 foto",
    jumlah: 3,
    kotak: { w: 200, h: 600, slot: kolom(3, 14, 52, 172, 152, 8), judulY: 37, kakiY: 556 },
  },
  kotak4: {
    nama: "Kotak 2 × 2",
    jumlah: 4,
    kotak: {
      w: 400,
      h: 600,
      slot: Array.from({ length: 4 }, (_, i) => ({
        x: 18 + (i % 2) * 186,
        y: 74 + Math.floor(i / 2) * 234,
        w: 178,
        h: 226,
        foto: i,
      })),
      judulY: 50,
      kakiY: 568,
    },
  },
  besar1: {
    nama: "Satu foto besar",
    jumlah: 1,
    kotak: { w: 400, h: 500, slot: [{ x: 20, y: 20, w: 360, h: 380, foto: 0 }], judulY: 440, kakiY: 468 },
  },
  cerita3: {
    nama: "Satu besar, dua kecil",
    jumlah: 3,
    kotak: {
      w: 400,
      h: 600,
      slot: [
        { x: 18, y: 72, w: 364, h: 270, foto: 0 },
        { x: 18, y: 352, w: 177, h: 186, foto: 1 },
        { x: 205, y: 352, w: 177, h: 186, foto: 2 },
      ],
      judulY: 50,
      kakiY: 568,
    },
  },
};

const HATI = "M0 6C-9 0 -7 -7 -3 -7C-1 -7 0 -5 0 -4C0 -5 1 -7 3 -7C7 -7 9 0 0 6Z";
const BINTANG = "M0 -7L1.8 -2.2L7 -2L3 1.2L4.4 6.2L0 3.4L-4.4 6.2L-3 1.2L-7 -2L-1.8 -2.2Z";

export function pola(jenis: Pola, w: number, h: number, warna: string) {
  if (jenis === "polos") return "";
  let s = "";
  if (jenis === "garis") {
    for (let x = 0; x < w; x += 40) s += `<rect x="${x}" y="0" width="20" height="${h}" fill="${warna}"/>`;
    return s;
  }
  const jarak = jenis === "kotak" ? 25 : 28;
  for (let r = 0; r * jarak < h + jarak; r++)
    for (let c = 0; c * jarak < w + jarak; c++) {
      const [x, y] = [c * jarak, r * jarak];
      if (jenis === "kotak") {
        if ((r + c) % 2) s += `<rect x="${x}" y="${y}" width="${jarak}" height="${jarak}" fill="${warna}"/>`;
        continue;
      }
      const px = x + (r % 2 ? jarak / 2 : 0);
      if (jenis === "titik") s += `<circle cx="${px}" cy="${y}" r="5" fill="${warna}"/>`;
      else
        s += `<path d="${jenis === "hati" ? HATI : BINTANG}" transform="translate(${px} ${y})" fill="${warna}"/>`;
    }
  return s;
}

export function gambarKustom(k: FrameKustom, tanda: boolean): GambarFrame {
  if (k.jenis === "unggah" && k.hamparan) {
    const { w, h, slot } = k.hamparan;
    return { w, h, bawah: "", slot, atas: tanda ? logoKecil(w - 30, h - 20, 14, C.kertas) : "" };
  }
  const t = TATA[k.tata].kotak;
  const besar = t.w > 200;
  return {
    w: t.w,
    h: t.h,
    bawah: `<rect width="${t.w}" height="${t.h}" fill="${k.kertas}"/>${k.latar ? "" : pola(k.pola, t.w, t.h, k.warnaPola)}`,
    slot: t.slot.map((s) => ({ ...s, r: k.sudut })),
    atas:
      T(t.w / 2, t.judulY, k.judul, besar ? 30 : 21, { f: "Gabarito", w: 900, c: k.teks, maks: t.w - 36 }) +
      T(t.w / 2, t.kakiY, k.kaki, besar ? 14 : 10, { w: 700, c: k.teks, maks: t.w - 36 }) +
      (tanda ? logoKecil(t.w / 2, t.kakiY + 6, besar ? 20 : 17, k.teks) : ""),
  };
}

export const jumlahKustom = (k: FrameKustom) =>
  k.jenis === "unggah" && k.hamparan ? Math.max(1, k.hamparan.slot.length) : TATA[k.tata].jumlah;

export const kustomBaru = (): FrameKustom => ({
  id: crypto.randomUUID().slice(0, 8),
  nama: "Frame buatanku",
  dibuat: Date.now(),
  jenis: "susun",
  tata: "strip4",
  kertas: "#FFC414",
  warnaPola: "#FFD75E",
  pola: "kotak",
  sudut: 0,
  judul: "GENG KITA",
  kaki: "difoto rame-rame",
  teks: C.tinta,
});

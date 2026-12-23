import { C, T, b, di, garis } from "./seni/dasar";
import { logoKecil } from "./seni/merek";
import { PROP } from "./seni/prop";
import type { NamaGeng } from "./seni/orang";
import type { IdNaskah } from "./naskah";
import type { IdFilter } from "./mesin/filter";

export type Slot = {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  foto: number;
};

export const keluarBingkai = (s: Slot) => (s.r ?? 0) >= 40;

export type GambarFrame = { w: number; h: number; bawah: string; slot: Slot[]; atas: string };
export type Warna = { id: string; nama: string } & Record<string, string>;
export type Isian = { id: string; label: string; awal: string; maks: number };

export type IdFrame =
  | "polos"
  | "pasfoto"
  | "struk"
  | "bukber"
  | "lebaran"
  | "mudik"
  | "wisuda"
  | "konser"
  | "ultah"
  | "spanduk"
  | "kaleng"
  | "koran"
  | "rapor"
  | "ktp"
  | "imlek"
  | "merdeka"
  | "hajatan"
  | "sebelahan";

export type Frame = {
  id: IdFrame;
  nama: string;
  cerita: string;
  jumlah: 1 | 3 | 4 | 8;
  naskah: IdNaskah;
  geng: NamaGeng;
  latarContoh: readonly string[];
  filter?: IdFilter;
  warna: readonly Warna[];
  isian: readonly Isian[];
  buat: (w: Warna, t: Record<string, string>, o: { tanda: boolean }) => GambarFrame;
};

const kotak = (x: number, y: number, w: number, h: number, warna: string, lain = "") =>
  `<rect x="${b(x)}" y="${b(y)}" width="${b(w)}" height="${b(h)}" fill="${warna}"${lain}/>`;
const deret = <R>(n: number, f: (i: number) => R) => Array.from({ length: n }, (_, i) => f(i));
const baris = (n: number, x: number, y: number, w: number, h: number, jarak: number, r?: number): Slot[] =>
  deret(n, (i) => ({ x, y: y + i * (h + jarak), w, h, foto: i, ...(r ? { r } : {}) }));
const G = "Gabarito" as const;
const TANGGAL = "{tanggal}";
const kodeBatang = (x: number, y: number, h: number, k = 2.4, warna: string = C.tinta) => {
  let px = 0;
  let s = "";
  [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 1, 2].forEach((v, i) => {
    if (i % 2 === 0) s += kotak(x + px, y, v * k, h, warna);
    px += v * k;
  });
  return s;
};
const gerigi = (w: number, h: number, n: number, warna: string) => {
  const l = w / n / 2;
  const naik = deret(n, () => `l${b(l)} 6l${b(l)} -6`).join("");
  const turun = deret(n, () => `l${b(-l)} 6l${b(-l)} -6`).join("");
  return `<path d="M0 0${naik}V${h - 6}${turun}Z" fill="${warna}"/>`;
};

const LELE = `<path d="M-30 0C-24 -11 -6 -12 6 -8C16 -5 22 -3 30 -9C28 -3 28 3 30 9C22 3 16 5 6 8C-6 12 -24 11 -30 0Z" fill="#3B4A54"/><path d="M-26 4C-16 10 -2 9 8 6C-2 12 -20 13 -26 4Z" fill="#9FB3BE"/><circle cx="-21" cy="-3" r="1.8" fill="#fff"/><path d="M-29 1C-36 2 -38 8 -37 12M-28 3C-32 7 -31 12 -29 15M-29 -1C-36 -4 -39 -8 -38 -12" fill="none" stroke="#3B4A54" stroke-width="1.6" stroke-linecap="round"/><path d="M-4 -10L6 -15L10 -8Z" fill="#3B4A54"/>`;
const AYAM = `<path d="M-14 -2C-20 -12 -16 -22 -9 -23C-5 -23 -4 -18 -3 -14C2 -8 10 -10 13 -20C22 -18 22 0 12 8C4 14 -10 12 -14 -2Z" fill="#C8501E"/><path d="M13 -20C18 -26 28 -22 26 -12C25 -4 20 0 16 2C20 -8 18 -14 13 -20Z" fill="${C.hijau}"/><path d="M-13 -22C-17 -29 -12 -29 -11 -26C-11 -31 -6 -31 -6 -26C-3 -29 -2 -24 -5 -22Z" fill="${C.merah}"/><path d="M-16 -17L-23 -14L-15 -13Z" fill="${C.kuning}"/><path d="M-14 -12Q-17 -6 -12 -7Z" fill="${C.merah}"/><circle cx="-11" cy="-17" r="1.4" fill="${C.tinta}"/><path d="M-3 11V20M5 10V20M-7 20H0M1 20H8" fill="none" stroke="${C.kuning}" stroke-width="2.2" stroke-linecap="round"/>`;

export const WARNA_SEBELAHAN: readonly Warna[] = [
  { id: "putih", nama: "Putih", kertas: "#FFFFFF", teks: C.tinta },
  { id: "hitam", nama: "Hitam", kertas: C.tinta, teks: "#FFFFFF" },
  { id: "kuning", nama: "Kuning", kertas: C.kuning, teks: C.tinta },
  { id: "jambu", nama: "Pink", kertas: "#FFB3C1", teks: "#7A2230" },
  { id: "malam", nama: "Biru tua", kertas: "#1C2350", teks: "#FFFFFF" },
];
export const KOTAK_SEBELAHAN = { w: 186, h: 121 } as const;
export function frameSebelahan(w: Warna, t: Record<string, string>, o: { tanda: boolean }): GambarFrame {
  const { w: lw, h } = KOTAK_SEBELAHAN;
  return {
    w: 400,
    h: 600,
    bawah: kotak(0, 0, 400, 600, w.kertas),
    slot: deret(8, (i) => ({
      x: i % 2 ? 200 : 14,
      y: 14 + Math.floor(i / 2) * (h + 6),
      w: i % 2 ? lw : lw + 0.7,
      h,
      foto: i,
    })),
    atas:
      T(107, 548, t.kiri, 17, { f: G, w: 800, c: w.teks, maks: 180 }) +
      T(293, 548, t.kanan, 17, { f: G, w: 800, c: w.teks, maks: 180 }) +
      T(200, 567, t.bawah, 10.5, { w: 600, c: w.teks, maks: 372 }) +
      (o.tanda ? logoKecil(200, 573, 20, w.teks) : ""),
  };
}

export const FRAME: Record<IdFrame, Frame> = {
  polos: {
    id: "polos",
    nama: "Polos",
    cerita: "Frame polos isi 4 foto. Banyak pilihan warnanya.",
    jumlah: 4,
    naskah: "pasfoto",
    geng: "kampus",
    latarContoh: [C.merah, C.biru, C.merah, C.biru],
    warna: [
      { id: "putih", nama: "Putih", kertas: "#FFFFFF", teks: C.tinta },
      { id: "hitam", nama: "Hitam", kertas: C.tinta, teks: "#FFFFFF" },
      { id: "merah", nama: "Merah", kertas: C.merah, teks: "#FFFFFF" },
      { id: "biru", nama: "Biru", kertas: C.biru, teks: C.tinta },
      { id: "kuning", nama: "Kuning", kertas: C.kuning, teks: C.tinta },
      { id: "jambu", nama: "Pink", kertas: "#FFB3C1", teks: "#7A2230" },
      { id: "pandan", nama: "Hijau", kertas: "#BFE3B4", teks: "#15472F" },
      { id: "ungu", nama: "Ungu", kertas: "#CDB8FF", teks: "#33186B" },
    ],
    isian: [{ id: "bawah", label: "Tulisan bawah", awal: TANGGAL, maks: 40 }],
    buat: (w, t, o) => ({
      w: 200,
      h: 600,
      bawah: kotak(0, 0, 200, 600, w.kertas),
      slot: baris(4, 12, 12, 176, 125, 6),
      atas: o.tanda
        ? logoKecil(100, 544, 30, w.teks) + T(100, 590, t.bawah, 8.5, { c: w.teks, w: 500, maks: 176 })
        : T(100, 571, t.bawah, 13, { c: w.teks, w: 700, f: G, maks: 176 }),
    }),
  },

  pasfoto: {
    id: "pasfoto",
    nama: "Pas foto",
    cerita: "Satu lembar isi pas foto ukuran 4×6, 3×4, dan 2×3.",
    jumlah: 4,
    naskah: "sendiri",
    geng: "sendiri",
    latarContoh: [C.merah, C.merah, C.merah, C.merah],
    warna: [
      { id: "putih", nama: "Putih", kertas: "#FFFFFF", garis: "#C9D0D7", teks: C.tinta },
      { id: "merah", nama: "Merah", kertas: C.merah, garis: "#FFFFFF", teks: "#FFFFFF" },
      { id: "biru", nama: "Biru", kertas: C.biru, garis: "#FFFFFF", teks: C.tinta },
    ],
    isian: [{ id: "bawah", label: "Tulisan bawah", awal: "foto KTP gagal", maks: 48 }],
    buat: (w, t, o) => {
      const slot: Slot[] = [
        { x: 18, y: 18, w: 172, h: 236, foto: 0 },
        { x: 210, y: 18, w: 172, h: 236, foto: 1 },
        ...deret(3, (i) => ({ x: 18 + i * 125, y: 276, w: 114, h: 150, foto: i + 1 })),
        ...deret(4, (i) => ({ x: 18 + i * 93.67, y: 448, w: 83, h: 112, foto: i })),
      ];
      return {
        w: 400,
        h: 600,
        bawah:
          kotak(0, 0, 400, 600, w.kertas) +
          slot
            .map((s) =>
              kotak(s.x - 3, s.y - 3, s.w + 6, s.h + 6, "#fff", ` stroke="${w.garis}" stroke-width=".9"`),
            )
            .join(""),
        slot,
        atas:
          T(18, 588, t.bawah, 11, { a: "start", c: w.teks, maks: o.tanda ? 300 : 364 }) +
          (o.tanda ? logoKecil(359, 570, 23, w.teks) : ""),
      };
    },
  },

  struk: {
    id: "struk",
    nama: "Struk",
    cerita: "Modelnya kayak struk belanja, fotonya otomatis hitam putih.",
    jumlah: 3,
    naskah: "nongkrong",
    geng: "kantor",
    latarContoh: ["#FFD86B", "#8FD0FF", "#F2B8C6"],
    filter: "struk",
    warna: [
      { id: "putih", nama: "Putih", kertas: "#FFFFFF", teks: C.tinta },
      { id: "kuning", nama: "Kuning", kertas: "#FFF1A8", teks: C.tinta },
      { id: "jambu", nama: "Pink", kertas: "#FFD9DF", teks: C.tinta },
    ],
    isian: [
      { id: "kasir", label: "Nama kasir", awal: "DIRI SENDIRI", maks: 24 },
      { id: "waktu", label: "Tanggal", awal: TANGGAL, maks: 30 },
      { id: "item1", label: "Barang pertama", awal: "KETAWA LEPAS", maks: 20 },
      { id: "item2", label: "Barang kedua", awal: "JANJI NGOPI LAGI", maks: 20 },
      { id: "total", label: "Total", awal: "KENANGAN", maks: 14 },
    ],
    buat: (w, t, o) => {
      const m = { f: "Mono", w: 500, c: w.teks } as const;
      const it = [
        [t.item1, "4 x"],
        ["GANTI GAYA", "3 x"],
        ["FOTO MEREM", "1 x"],
        [t.item2, "1 x"],
      ];
      return {
        w: 200,
        h: 600,
        bawah: gerigi(200, 600, 20, w.kertas),
        slot: baris(3, 14, 84, 172, 112, 6),
        atas:
          (o.tanda
            ? logoKecil(100, 18, 30, w.teks)
            : T(100, 42, "STRUK FOTO", 19, { f: G, w: 900, c: w.teks })) +
          T(100, 62, `KASIR: ${t.kasir}`.toUpperCase(), 7.5, { ...m, maks: 172 }) +
          T(100, 73, t.waktu.toUpperCase(), 7.5, { ...m, maks: 172 }) +
          `<path d="M14 446H186M14 514H186" fill="none" stroke="${w.teks}" stroke-width="1" stroke-dasharray="3 3"/>` +
          it
            .map(
              ([a, n], i) =>
                T(14, 461 + i * 13.5, a.toUpperCase(), 7.8, { ...m, a: "start", maks: 104 }) +
                T(140, 461 + i * 13.5, n, 7.8, { ...m, a: "end" }) +
                T(186, 461 + i * 13.5, "0", 7.8, { ...m, a: "end" }),
            )
            .join("") +
          T(14, 530, "TOTAL", 11, { ...m, a: "start", w: 700 }) +
          T(186, 530, t.total.toUpperCase(), 11, { ...m, a: "end", w: 700, maks: 118 }) +
          kodeBatang(41, 542, 26, 2.13, w.teks) +
          T(100, 582, "KENANGAN TIDAK DAPAT DITUKAR", 6.8, m),
      };
    },
  },

  bukber: {
    id: "bukber",
    nama: "Bukber",
    cerita: "Buat foto bukber bareng temen atau keluarga.",
    jumlah: 4,
    naskah: "bukber",
    geng: "kampus",
    latarContoh: ["#FF9E5E", "#F2B8C6", "#8FB8FF", "#FFD86B"],
    warna: [
      { id: "malam", nama: "Malam", kertas: "#1C2350", teks: "#FFFFFF", aksen: "#FFD86B" },
      { id: "magrib", nama: "Magrib", kertas: "#E8542F", teks: "#FFFFFF", aksen: "#FFE08A" },
      { id: "sirup", nama: "Sirup", kertas: "#9C1230", teks: "#FFFFFF", aksen: "#FFC2CC" },
      { id: "pandan", nama: "Pandan", kertas: "#0F5B3E", teks: "#FFFFFF", aksen: "#D9E27A" },
    ],
    isian: [
      { id: "judul", label: "Judul", awal: "BUKBER", maks: 14 },
      { id: "sub", label: "Bawah judul", awal: "akhirnya, bukan wacana", maks: 26 },
      { id: "kaki1", label: "Baris bawah 1", awal: "Wacana di grup: 4 bulan", maks: 38 },
      { id: "kaki2", label: "Baris bawah 2", awal: "Yang datang: lengkap", maks: 38 },
    ],
    buat: (w, t, o) => ({
      w: 200,
      h: 600,
      bawah:
        kotak(0, 0, 200, 600, w.kertas) +
        `<path d="M170 25A20 20 0 1 0 179 53A16.500 16.5 0 0 1 170 25Z" fill="${w.aksen}"/>` +
        [
          [24, 20, 1.6],
          [70, 13, 1.2],
          [112, 27, 1.8],
          [132, 13, 1.2],
          [186, 74, 1.4],
        ]
          .map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="${s}" fill="#fff"/>`)
          .join(""),
      slot: baris(4, 14, 82, 172, 110, 6),
      atas:
        T(14, 54, t.judul, 27, { f: G, w: 900, c: w.teks, a: "start", maks: 126 }) +
        T(14, 70, t.sub, 11, { c: w.aksen, a: "start", w: 700, maks: 136 }) +
        T(14, 564, t.kaki1, 9, { c: w.teks, w: 600, a: "start", maks: o.tanda ? 128 : 172 }) +
        T(14, 578, t.kaki2, 9, { c: w.teks, w: 600, a: "start", maks: o.tanda ? 128 : 172 }) +
        (o.tanda ? logoKecil(166, 556, 24, w.teks) : ""),
    }),
  },

  lebaran: {
    id: "lebaran",
    nama: "Lebaran",
    cerita: "Buat foto lebaran bareng keluarga besar.",
    jumlah: 3,
    naskah: "lebaran",
    geng: "lebaran",
    latarContoh: ["#EAF4E4", "#FFE9A8", "#BFE3D0"],
    warna: [
      {
        id: "hijau",
        nama: "Hijau",
        kertas: "#0F5B3E",
        bingkai: "#F6D44B",
        teks: "#FFF3C9",
        redup: "#CBE3CF",
      },
      {
        id: "kuning",
        nama: "Kuning",
        kertas: "#F6D44B",
        bingkai: "#0F5B3E",
        teks: "#0F3D2A",
        redup: "#2B5B41",
      },
      { id: "biru", nama: "Biru", kertas: "#123E7C", bingkai: "#FFE08A", teks: "#FFF3C9", redup: "#BFD3F2" },
      {
        id: "putih",
        nama: "Putih",
        kertas: "#FFFFFF",
        bingkai: "#0F5B3E",
        teks: "#0F5B3E",
        redup: "#3F6B55",
      },
    ],
    isian: [
      { id: "judul1", label: "Judul baris 1", awal: "Mohon maaf", maks: 16 },
      { id: "judul2", label: "Judul baris 2", awal: "lahir & batin", maks: 16 },
      { id: "keluarga", label: "Nama keluarga", awal: "Keluarga Besar H. Ciiis", maks: 34 },
      { id: "tahun", label: "Tahun", awal: "Idulfitri 1448 H", maks: 30 },
    ],
    buat: (w, t, o) => {
      const slot = baris(3, 17, 80, 166, 138, 14, 69);
      return {
        w: 200,
        h: 600,
        bawah:
          kotak(0, 0, 200, 600, w.kertas) +
          di(25, 33, 0.62, PROP.ketupat("#F6D44B", "#8CBF3F"), 0) +
          di(175, 33, 0.62, PROP.ketupat("#F6D44B", "#8CBF3F"), 0) +
          slot.map((s) => kotak(s.x - 4, s.y - 4, s.w + 8, s.h + 8, w.bingkai, ` rx="73"`)).join(""),
        slot,
        atas:
          T(100, 34, t.judul1, 17, { f: G, w: 800, c: w.teks, maks: 104 }) +
          T(100, 53, t.judul2, 17, { f: G, w: 800, c: w.teks, maks: 104 }) +
          T(100, o.tanda ? 555 : 562, t.keluarga, 11, { w: 700, c: w.teks, maks: 172 }) +
          T(100, o.tanda ? 568 : 577, t.tahun, 9.5, { w: 500, c: w.redup, maks: 172 }) +
          (o.tanda ? logoKecil(100, 574, 17, w.redup) : ""),
      };
    },
  },

  mudik: {
    id: "mudik",
    nama: "Karcis mudik",
    cerita: "Modelnya kayak tiket kereta. Kota asal dan tujuannya bisa diganti.",
    jumlah: 3,
    naskah: "keluarga",
    geng: "sahabat",
    latarContoh: ["#8FD0FF", "#FFD86B", "#F2B8C6"],
    warna: [
      { id: "jingga", nama: "Jingga", kertas: "#FFEFD2", utama: "#E8542F", teks: "#2B1A15" },
      { id: "hijau", nama: "Hijau", kertas: "#EAF4E4", utama: "#1E8A5A", teks: "#12301F" },
      { id: "biru", nama: "Biru", kertas: "#E3F1FF", utama: "#0059B3", teks: "#10233A" },
    ],
    isian: [
      { id: "dari", label: "Berangkat dari", awal: "Jakarta", maks: 16 },
      { id: "ke", label: "Tujuan", awal: "Rumah Ibu", maks: 16 },
      { id: "kelas", label: "Kelas", awal: "Berdiri, dekat pintu", maks: 30 },
      { id: "bawaan", label: "Bawaan", awal: "3 kardus, 1 rice cooker", maks: 34 },
      { id: "waktu", label: "Tanggal", awal: TANGGAL, maks: 30 },
    ],
    buat: (w, t, o) => ({
      w: 200,
      h: 600,
      bawah:
        `<path d="M0 0H200V100a8 8 0 0 0 0 16V484a8 8 0 0 0 0 16V600H0V500a8 8 0 0 0 0 -16V116a8 8 0 0 0 0 -16Z" fill="${w.kertas}"/>` +
        kotak(0, 0, 200, 34, w.utama) +
        `<path d="M12 108H188M12 492H188" fill="none" stroke="${w.utama}" stroke-width="1.6" stroke-dasharray="4 4"/>`,
      slot: baris(3, 14, 122, 172, 114, 8),
      atas:
        T(14, 23, "KARCIS MUDIK", 16, { f: G, w: 900, c: "#fff", a: "start" }) +
        T(186, 22, "No. 001", 8, { f: "Mono", w: 500, c: "#fff", a: "end" }) +
        T(14, 50, "DARI", 6.5, { w: 700, c: w.utama, a: "start" }) +
        T(14, 68, t.dari, 16, { f: G, w: 800, c: w.teks, a: "start", maks: 172 }) +
        T(14, 82, "KE", 6.5, { w: 700, c: w.utama, a: "start" }) +
        T(14, 99, t.ke, 16, { f: G, w: 800, c: w.teks, a: "start", maks: 172 }) +
        `<g transform="translate(167 72)">${`<path d="M-18 -12H12Q18 -12 19 -4L20 6H-18Z" fill="${w.utama}"/><path d="M-14 -8H-6V-2H-14ZM-3 -8H5V-2H-3ZM8 -8H12Q14.500 -8 15 -2H8Z" fill="${w.kertas}"/><path d="M-15 -14H8V-19H-15Z" fill="#C8975B"/><circle cx="-9" cy="7" r="4.4" fill="${w.teks}"/><circle cx="11" cy="7" r="4.4" fill="${w.teks}"/><circle cx="-9" cy="7" r="1.6" fill="${w.kertas}"/><circle cx="11" cy="7" r="1.6" fill="${w.kertas}"/>`}</g>` +
        T(14, 510, "KELAS", 6.5, { w: 700, c: w.utama, a: "start" }) +
        T(14, 522, t.kelas, 10, { w: 700, c: w.teks, a: "start", maks: 172 }) +
        T(14, 537, "BAWAAN", 6.5, { w: 700, c: w.utama, a: "start" }) +
        T(14, 549, t.bawaan, 10, { w: 700, c: w.teks, a: "start", maks: 172 }) +
        kodeBatang(14, 562, 22, o.tanda ? 1.9 : 3.3, w.teks) +
        T(14, 593, t.waktu, 6.6, { f: "Mono", w: 500, c: w.teks, a: "start", maks: 110 }) +
        (o.tanda ? logoKecil(162, 562, 25, w.utama) : ""),
    }),
  },

  wisuda: {
    id: "wisuda",
    nama: "Wisuda",
    cerita: "Buat foto wisuda. Predikat dan jurusannya bisa diganti.",
    jumlah: 4,
    naskah: "wisuda",
    geng: "wisuda",
    latarContoh: [C.biru, C.merah, C.biru, C.merah],
    warna: [
      { id: "gading", nama: "Krem", kertas: "#FBF3E0", emas: "#B8892B", teks: "#7A2230" },
      { id: "marun", nama: "Marun", kertas: "#7A2230", emas: "#E3B95A", teks: "#FBF3E0" },
      { id: "biru", nama: "Biru tua", kertas: "#14305E", emas: "#E3B95A", teks: "#FFFFFF" },
      { id: "hijau", nama: "Hijau", kertas: "#134B37", emas: "#E3B95A", teks: "#FFFFFF" },
    ],
    isian: [
      { id: "judul", label: "Judul", awal: "LULUS JUGA", maks: 16 },
      { id: "predikat", label: "Predikat", awal: "SANGAT LEGA", maks: 20 },
      { id: "nama", label: "Nama atau jurusan", awal: "Revisi ke-14", maks: 36 },
    ],
    buat: (w, t, o) => ({
      w: 200,
      h: 600,
      bawah:
        kotak(0, 0, 200, 600, w.kertas) +
        `<rect x="7" y="7" width="186" height="586" fill="none" stroke="${w.emas}" stroke-width="2"/><rect x="11" y="11" width="178" height="578" fill="none" stroke="${w.emas}" stroke-width=".8"/>` +
        [
          [11, 11],
          [189, 11],
          [11, 589],
          [189, 589],
        ]
          .map(
            ([x, y]) => `<path d="M0 -7L7 0L0 7L-7 0Z" transform="translate(${x} ${y})" fill="${w.emas}"/>`,
          )
          .join(""),
      slot: baris(4, 20, 54, 160, 111, 6),
      atas:
        T(100, 42, t.judul, 25, { f: G, w: 800, c: w.teks, maks: 158 }) +
        T(100, 538, "dengan predikat", 9, { w: 500, c: w.teks }) +
        T(100, 556, t.predikat, 17, { f: G, w: 800, c: w.teks, maks: 158 }) +
        T(100, 570, t.nama, 8.5, { w: 500, c: w.teks, maks: 158 }) +
        (o.tanda ? logoKecil(100, 573, 13, w.emas) : ""),
    }),
  },

  konser: {
    id: "konser",
    nama: "Konser",
    cerita: "Modelnya kayak tiket konser.",
    jumlah: 3,
    naskah: "konser",
    geng: "konser",
    latarContoh: ["#FF7EB6", "#FFE94A", "#45D6C5"],
    warna: [
      { id: "ungu", nama: "Ungu", kertas: "#7B2FF2", judul: "#FFE94A", teks: "#FFFFFF", redup: "#DCC8FF" },
      { id: "jambu", nama: "Pink", kertas: "#FF4F9A", judul: "#FFFFFF", teks: "#FFFFFF", redup: "#FFD6E7" },
      { id: "hitam", nama: "Hitam", kertas: C.tinta, judul: "#45D6C5", teks: "#FFFFFF", redup: "#B9C2CB" },
      { id: "limau", nama: "Lime", kertas: "#C8F04B", judul: C.tinta, teks: C.tinta, redup: "#45551A" },
    ],
    isian: [
      { id: "judul", label: "Judul", awal: "BARIS DEPAN", maks: 18 },
      { id: "kategori", label: "Kategori", awal: "SUARA SERAK", maks: 22 },
      { id: "kursi", label: "Kursi", awal: "BERDIRI TERUS", maks: 22 },
    ],
    buat: (w, t, o) => ({
      w: 200,
      h: 600,
      bawah:
        `<path d="M0 0H200V489a11 11 0 0 0 0 22V600H0V511a11 11 0 0 0 0 -22Z" fill="${w.kertas}"/>` +
        `<path d="M16 500H184" fill="none" stroke="${w.teks}" stroke-width="2" stroke-dasharray="5 5" opacity=".7"/>`,
      slot: baris(3, 14, 48, 172, 140, 8),
      atas:
        T(100, 35, t.judul, 25, { f: G, w: 900, c: w.judul, maks: 172 }) +
        T(16, 527, "KATEGORI", 7, { a: "start", c: w.redup, w: 700 }) +
        T(16, 543, t.kategori, 13.5, { a: "start", c: w.teks, w: 800, maks: o.tanda ? 118 : 168 }) +
        T(16, 563, "KURSI", 7, { a: "start", c: w.redup, w: 700 }) +
        T(16, 579, t.kursi, 13.5, { a: "start", c: w.teks, w: 800, maks: o.tanda ? 118 : 168 }) +
        (o.tanda ? logoKecil(161, 556, 26, w.judul) : ""),
    }),
  },

  ultah: {
    id: "ultah",
    nama: "Ulang tahun",
    cerita: "Buat foto ulang tahun. Nama dan umurnya bisa diganti.",
    jumlah: 4,
    naskah: "ultah",
    geng: "sahabat",
    latarContoh: ["#8FD0FF", "#F2B8C6", "#FFD86B", C.merah],
    warna: [
      {
        id: "jambu",
        nama: "Pink",
        kertas: "#FF8FA8",
        kotak: "#FFA5B8",
        judul: "#FFFFFF",
        teks: "#5A1226",
        pita: C.kuning,
      },
      {
        id: "langit",
        nama: "Biru muda",
        kertas: "#58B9FF",
        kotak: "#74C6FF",
        judul: "#FFFFFF",
        teks: "#0B2E4D",
        pita: C.kuning,
      },
      {
        id: "kuning",
        nama: "Kuning",
        kertas: "#FFC414",
        kotak: "#FFD04A",
        judul: "#FFFFFF",
        teks: "#4A3200",
        pita: C.biru,
      },
    ],
    isian: [
      { id: "nama", label: "Yang ulang tahun", awal: "TAMBAH UMUR", maks: 16 },
      { id: "umur", label: "Umur", awal: "Umur: rahasia", maks: 28 },
      { id: "harapan", label: "Harapan", awal: "Traktirannya ditunggu", maks: 38 },
    ],
    buat: (w, t, o) => ({
      w: 200,
      h: 600,
      bawah:
        kotak(0, 0, 200, 600, w.kertas) +
        deret(15, (r) =>
          deret(5, (c) => ((r + c) % 2 ? "" : kotak(c * 40, r * 40, 40, 40, w.kotak))).join(""),
        ).join("") +
        `<path d="M-4 0Q50 26 100 8T204 0" fill="none" stroke="${w.judul}" stroke-width="1.6"/>` +
        deret(
          8,
          (i) =>
            `<path d="M-7 0H7L0 13Z" transform="translate(${10 + i * 26} ${b([8, 13, 14.5, 12, 9, 7.5, 7, 4][i])})" fill="${[w.pita, w.judul, C.hijau][i % 3]}"/>`,
        ).join(""),
      slot: baris(4, 14, 68, 172, 113, 6),
      atas:
        T(100, 57, t.nama, 24, { f: G, w: 900, c: w.judul, maks: 172, tepi: w.teks, tebalTepi: 4 }) +
        T(100, 560, t.umur, 14, { f: G, w: 800, c: w.teks, maks: 172 }) +
        T(100, 574, t.harapan, 9, { w: 600, c: w.teks, maks: 172 }) +
        (o.tanda ? logoKecil(100, 579, 15, w.teks) : ""),
    }),
  },

  spanduk: {
    id: "spanduk",
    nama: "Spanduk lele",
    cerita: "Modelnya kayak spanduk tenda pecel lele.",
    jumlah: 3,
    naskah: "nongkrong",
    geng: "kampus",
    latarContoh: ["#8FD0FF", "#FFD86B", "#F2B8C6"],
    warna: [
      {
        id: "putih",
        nama: "Kain putih",
        kertas: "#FFFDF5",
        lipat: "#EFE9D8",
        satu: "#D8161B",
        dua: "#0B57A8",
        tiga: "#0E8A45",
        tepi: "#FFD400",
      },
      {
        id: "kuning",
        nama: "Kain kuning",
        kertas: "#FFD93B",
        lipat: "#F2C91C",
        satu: "#D8161B",
        dua: "#0B57A8",
        tiga: "#0B6B36",
        tepi: "#FFFFFF",
      },
      {
        id: "biru",
        nama: "Kain biru",
        kertas: "#0B57A8",
        lipat: "#094A8F",
        satu: "#FF5A3C",
        dua: "#FFFFFF",
        tiga: "#8EE36B",
        tepi: "#FFE94A",
      },
    ],
    isian: [
      { id: "judul", label: "Tulisan besar", awal: "KETAWA", maks: 12 },
      { id: "atas", label: "Tulisan atas", awal: "SEDIA", maks: 18 },
      { id: "menu1", label: "Menu 1", awal: "SENYUM GORENG", maks: 20 },
      { id: "menu2", label: "Menu 2", awal: "GAYA BAKAR", maks: 20 },
      { id: "cabang", label: "Cabang", awal: "Cabang: depan kosan", maks: 34 },
    ],
    buat: (w, t, o) => ({
      w: 200,
      h: 600,
      bawah:
        kotak(0, 0, 200, 600, w.kertas) +
        [0.24, 0.52, 0.8]
          .map((x) => `<path d="M${200 * x} 0V600" fill="none" stroke="${w.lipat}" stroke-width="3"/>`)
          .join("") +
        [
          [9, 9],
          [191, 9],
          [9, 591],
          [191, 591],
        ]
          .map(
            ([x, y]) =>
              `<circle cx="${x}" cy="${y}" r="4.4" fill="none" stroke="#9AA3AD" stroke-width="2.2"/>`,
          )
          .join(""),
      slot: baris(3, 14, 82, 172, 124, 22),
      atas:
        T(100, 25, t.atas, 13, { f: G, w: 900, c: w.dua, maks: 150 }) +
        T(100, 67, t.judul, 43, { f: G, w: 900, c: w.satu, maks: 164, tepi: w.tepi, tebalTepi: 6 }) +
        T(100, 222.5, t.menu1, 14, { f: G, w: 900, c: w.tiga, maks: 170 }) +
        T(100, 368.5, t.menu2, 14, { f: G, w: 900, c: w.dua, maks: 170 }) +
        di(46, 541, 1, LELE) +
        di(156, 541, 0.95, AYAM) +
        T(100, 543, "&", 20, { f: G, w: 900, c: w.satu }) +
        T(100, o.tanda ? 574 : 582, t.cabang, 10, { w: 800, c: w.dua, maks: 160 }) +
        (o.tanda ? logoKecil(100, 579, 15, w.satu) : ""),
    }),
  },

  kaleng: {
    id: "kaleng",
    nama: "Kaleng kerupuk",
    cerita: "Modelnya kayak kaleng kerupuk di warung.",
    jumlah: 3,
    naskah: "kos",
    geng: "sahabat",
    latarContoh: ["#FFD86B", "#F2B8C6", "#D9E27A"],
    warna: [
      { id: "biru", nama: "Biru", kertas: "#1767C9", terang: "#2F86EC", garis: "#FFFFFF", aksen: "#FFD400" },
      {
        id: "hijau",
        nama: "Hijau",
        kertas: "#127A4B",
        terang: "#1F9A62",
        garis: "#FFFFFF",
        aksen: "#FFD400",
      },
      {
        id: "merah",
        nama: "Merah",
        kertas: "#C5161B",
        terang: "#E2353A",
        garis: "#FFFFFF",
        aksen: "#FFD400",
      },
    ],
    isian: [
      { id: "merek", label: "Merek", awal: "KERUPUK", maks: 12 },
      { id: "rasa", label: "Rasa", awal: "rasa micin", maks: 24 },
      { id: "isi", label: "Tulisan bawah", awal: "Isi: satu geng", maks: 34 },
    ],
    buat: (w, t, o) => {
      const slot = baris(3, 26, 104, 148, 128, 14, 64);
      return {
        w: 200,
        h: 600,
        bawah:
          kotak(0, 0, 200, 600, w.kertas) +
          kotak(0, 0, 200, 40, "#D5DBE1") +
          kotak(0, 34, 200, 7, "#AEB7C0") +
          `<rect x="58" y="10" width="84" height="15" rx="7.5" fill="#BCC5CE"/><rect x="66" y="14" width="68" height="4" rx="2" fill="#EEF1F4"/>` +
          `<rect x="9" y="50" width="182" height="541" rx="10" fill="none" stroke="${w.garis}" stroke-width="2.6"/><rect x="14" y="55" width="172" height="531" rx="7" fill="${w.terang}"/>` +
          slot
            .map(
              (s) =>
                kotak(s.x - 6, s.y - 6, s.w + 12, s.h + 12, w.garis, ` rx="70"`) +
                kotak(s.x - 2.5, s.y - 2.5, s.w + 5, s.h + 5, w.kertas, ` rx="66.5"`),
            )
            .join(""),
        slot,
        atas:
          T(100, 82, t.merek, 24, { f: G, w: 900, c: w.aksen, maks: 150, tepi: w.kertas, tebalTepi: 4 }) +
          T(100, 94, t.rasa, 9, { w: 700, c: w.garis, maks: 150 }) +
          [173, 173 + 142]
            .map(
              (y) =>
                `<path d="M20 ${y + 64}H30M170 ${y + 64}H180" fill="none" stroke="${w.aksen}" stroke-width="3" stroke-linecap="round"/>`,
            )
            .join("") +
          T(100, o.tanda ? 552 : 560, t.isi, 11, { w: 800, c: w.garis, maks: 150 }) +
          (o.tanda ? logoKecil(100, 559, 21, w.garis) : ""),
      };
    },
  },

  koran: {
    id: "koran",
    nama: "Koran",
    cerita: "Foto kamu jadi berita utama di koran.",
    jumlah: 3,
    naskah: "pasfoto",
    geng: "kampus",
    latarContoh: ["#C9C4B7", "#B9B4A7", "#B9B4A7"],
    filter: "koran",
    warna: [
      { id: "koran", nama: "Kertas koran", kertas: "#F1ECDF", teks: C.tinta, garis: "#8A857A" },
      { id: "jambu", nama: "Pink", kertas: "#FFDCCB", teks: C.tinta, garis: "#A5796A" },
      { id: "putih", nama: "Putih", kertas: "#FFFFFF", teks: C.tinta, garis: "#9AA3AD" },
    ],
    isian: [
      { id: "nama", label: "Nama koran", awal: "HARIAN CIIIS", maks: 18 },
      { id: "waktu", label: "Tanggal", awal: TANGGAL, maks: 30 },
      { id: "judul1", label: "Judul baris 1", awal: "HEBOH! SATU GENG", maks: 22 },
      { id: "judul2", label: "Judul baris 2", awal: "FOTO BARENG LAGI", maks: 22 },
      {
        id: "isi",
        label: "Kalimat berita",
        awal: "Warga sekitar mengaku terganggu suara ketawanya.",
        maks: 80,
      },
    ],
    buat: (w, t, o) => {
      const kolom = (x: number, y: number, n: number, l: number) =>
        deret(n, (i) => kotak(x, y + i * 6.6, i === n - 1 ? l * 0.6 : l, 2.4, w.garis)).join("");
      return {
        w: 400,
        h: 600,
        bawah:
          kotak(0, 0, 400, 600, w.kertas) +
          `<path d="M18 57H382M18 76H382" fill="none" stroke="${w.teks}" stroke-width="1.5"/>`,
        slot: [
          { x: 18, y: 154, w: 364, h: 232, foto: 0 },
          { x: 18, y: 396, w: 177, h: 122, foto: 1 },
          { x: 205, y: 396, w: 177, h: 122, foto: 2 },
        ],
        atas:
          T(200, 46, t.nama, 41, { f: G, w: 900, c: w.teks, maks: 364 }) +
          T(18, 70, t.waktu, 9, { a: "start", w: 500, c: w.teks, maks: 200 }) +
          T(382, 70, "Harga eceran Rp2.000", 9, { a: "end", w: 500, c: w.teks }) +
          T(200, 109, t.judul1, 32, { f: G, w: 800, c: w.teks, maks: 364 }) +
          T(200, 142, t.judul2, 32, { f: G, w: 800, c: w.teks, maks: 364 }) +
          T(200, 536, t.isi, 11.5, { w: 700, c: w.teks, maks: 364 }) +
          kolom(18, 546, 7, 112) +
          kolom(144, 546, 7, 112) +
          (o.tanda ? logoKecil(326, 545, 42, w.teks) : kolom(270, 546, 7, 112)),
      };
    },
  },

  rapor: {
    id: "rapor",
    nama: "Rapor",
    cerita: "Modelnya kayak rapor sekolah. Pelajaran dan nilainya bisa kamu isi sendiri.",
    jumlah: 4,
    naskah: "pasfoto",
    geng: "kampus",
    latarContoh: [C.biru, C.merah, C.merah, C.biru],
    warna: [
      { id: "biru", nama: "Biru", sampul: "#0059B3", kertas: "#FDFDFB", teks: C.tinta },
      { id: "merah", nama: "Merah", sampul: "#B3141A", kertas: "#FDFDFB", teks: C.tinta },
      { id: "kuning", nama: "Kuning", sampul: C.kuning, judul: C.tinta, kertas: "#FDFDFB", teks: C.tinta },
    ],
    isian: [
      { id: "judul", label: "Judul", awal: "RAPOR PERSAHABATAN", maks: 24 },
      { id: "m1", label: "Pelajaran 1", awal: "Kekompakan: 98", maks: 32 },
      { id: "m2", label: "Pelajaran 2", awal: "Datang tepat waktu: 34", maks: 32 },
      { id: "m3", label: "Pelajaran 3", awal: "Bayar utang jajan: 41", maks: 32 },
      { id: "m4", label: "Pelajaran 4", awal: "Curhat malam: 100", maks: 32 },
      { id: "catatan", label: "Catatan wali kelas", awal: "Jangan duduk sebangku lagi.", maks: 48 },
    ],
    buat: (w, t, o) => {
      const nilai = [t.m1, t.m2, t.m3, t.m4].map((s) => {
        const p = s.lastIndexOf(":");
        return p < 0 ? [s, ""] : [s.slice(0, p).trim(), s.slice(p + 1).trim()];
      });
      return {
        w: 400,
        h: 600,
        bawah:
          kotak(0, 0, 400, 600, w.kertas) +
          kotak(0, 0, 400, 62, w.sampul) +
          `<g fill="none" stroke="#AEB6BF" stroke-width="1">${deret(6, (i) => `<path d="M18 ${362 + i * 33}H382"/>`).join("")}<path d="M18 362V527M298 362V527M382 362V527"/></g>`,
        slot: deret(4, (i) => ({
          x: 18 + (i % 2) * 185,
          y: 78 + Math.floor(i / 2) * 136,
          w: 179,
          h: 128,
          foto: i,
        })),
        atas:
          T(200, 40, t.judul, 25, { f: G, w: 900, c: w.judul ?? "#fff", maks: 364 }) +
          T(30, 384, "Mata pelajaran", 12, { a: "start", w: 800, c: w.teks }) +
          T(340, 384, "Nilai", 12, { w: 800, c: w.teks }) +
          nilai
            .map(
              ([a, n], i) =>
                T(30, 417 + i * 33, a, 13, { a: "start", w: 500, c: w.teks, maks: 256 }) +
                T(340, 417 + i * 33, n, 14, { w: 800, c: Number(n) < 50 ? C.merah : w.teks, maks: 72 }),
            )
            .join("") +
          T(18, 553, "Catatan wali kelas", 10.5, { a: "start", w: 800, c: w.teks }) +
          T(18, 572, t.catatan, 13, { a: "start", w: 500, c: w.teks, maks: o.tanda ? 270 : 364 }) +
          (o.tanda ? logoKecil(346, 546, 34, w.teks) : ""),
      };
    },
  },

  ktp: {
    id: "ktp",
    nama: "Kartu pertemanan",
    cerita: "Kartu anggota geng yang modelnya kayak KTP.",
    jumlah: 1,
    naskah: "pasfoto",
    geng: "pasangan",
    latarContoh: [C.biru],
    warna: [
      { id: "kuning", nama: "Kuning", kertas: "#FFE08A", pita: C.merah, teks: C.tinta },
      { id: "jambu", nama: "Pink", kertas: "#FFC9D4", pita: "#7A2230", teks: C.tinta },
      { id: "hijau", nama: "Hijau", kertas: "#CDEBC4", pita: "#0F5B3E", teks: C.tinta },
    ],
    isian: [
      { id: "geng", label: "Nama geng", awal: "ANAK KOS LANTAI DUA", maks: 26 },
      { id: "sejak", label: "Jadi teman", awal: "KANTIN, 19-08-2024", maks: 26 },
      { id: "receh", label: "Golongan receh", awal: "O", maks: 12 },
      { id: "kerja", label: "Pekerjaan", awal: "NONGKRONG", maks: 26 },
      { id: "warga", label: "Kewarganegaraan", awal: "WARGA GRUP WA", maks: 26 },
      { id: "hingga", label: "Berlaku hingga", awal: "SEUMUR HIDUP", maks: 26 },
    ],
    buat: (w, t, o) => {
      const d = [
        ["Nama Geng", t.geng],
        ["Jadi Teman", t.sejak],
        ["Golongan Receh", t.receh],
        ["Pekerjaan", t.kerja],
        ["Kewarganegaraan", t.warga],
        ["Berlaku Hingga", t.hingga],
      ];
      return {
        w: 600,
        h: 380,
        bawah:
          `<rect width="600" height="380" rx="18" fill="${w.kertas}"/>` +
          deret(
            3,
            (i) =>
              `<circle cx="210" cy="228" r="${46 + i * 30}" fill="none" stroke="#fff" stroke-width="7" opacity=".5"/>`,
          ).join("") +
          `<path d="M0 74V18A18 18 0 0 1 18 0H582A18 18 0 0 1 600 18V74Z" fill="${w.pita}"/>`,
        slot: [{ x: 412, y: 92, w: 160, h: 200, foto: 0 }],
        atas:
          T(300, 38, "KARTU TANDA PERTEMANAN", 25, { f: G, w: 900, c: "#fff" }) +
          T(300, 59, "Berlaku di semua tongkrongan", 12.5, { w: 600, c: "#fff" }) +
          d
            .map(
              ([a, v], i) =>
                T(28, 116 + i * 38, a, 14, { a: "start", w: 500, c: w.teks }) +
                T(158, 116 + i * 38, ":", 14, { a: "start", c: w.teks }) +
                T(170, 116 + i * 38, v.toUpperCase(), 14.5, { a: "start", w: 800, c: w.teks, maks: 226 }),
            )
            .join("") +
          garis("M432 334q12 -26 22 -4t16 -10t18 6t24 -12q-8 22 18 8", 2.4, w.teks) +
          T(492, 359, "tanda tangan ketua geng", 9.5, { w: 500, c: w.teks }) +
          (o.tanda ? logoKecil(60, 338, 26, w.teks) : ""),
      };
    },
  },

  imlek: {
    id: "imlek",
    nama: "Imlek",
    cerita: "Buat foto Imlek, ada lampion dan angpaonya.",
    jumlah: 3,
    naskah: "keluarga",
    geng: "sahabat",
    latarContoh: ["#FFE08A", "#F2B8C6", "#FFE08A"],
    warna: [
      { id: "merah", nama: "Merah", kertas: "#C4121A", corak: "#D42A30", emas: "#FFD15C", teks: "#FFF3C9" },
      { id: "emas", nama: "Emas", kertas: "#F3BE3E", corak: "#F8CC62", emas: "#B3141A", teks: "#7D0D12" },
    ],
    isian: [
      { id: "judul", label: "Ucapan", awal: "Gong Xi Fa Cai", maks: 22 },
      { id: "tahun", label: "Tahun", awal: "Tahun Baru Imlek 2578", maks: 32 },
      { id: "bawah", label: "Tulisan bawah", awal: "Angpaonya boleh transfer", maks: 38 },
    ],
    buat: (w, t, o) => {
      const slot = baris(3, 20, 92, 160, 136, 14);
      const lampion = (x: number, y: number, s: number) =>
        di(
          x,
          y,
          s,
          `<path d="M0 -70V-18" fill="none" stroke="${w.emas}" stroke-width="2"/><ellipse cx="0" cy="0" rx="20" ry="16" fill="${w.id === "merah" ? "#E8352F" : "#C4121A"}"/><path d="M-10 -14Q-17 0 -10 14M0 -16V16M10 -14Q17 0 10 14" fill="none" stroke="${w.id === "merah" ? w.emas : "#FFD15C"}" stroke-width="1.6"/><rect x="-9" y="-20" width="18" height="5" rx="1.5" fill="${w.emas}"/><rect x="-9" y="15" width="18" height="5" rx="1.5" fill="${w.emas}"/><path d="M-4 20V32M0 20V36M4 20V32" fill="none" stroke="${w.emas}" stroke-width="1.8" stroke-linecap="round"/>`,
        );
      const ombak = deret(11, (r) =>
        deret(6, (c) => {
          const x = c * 40 + (r % 2 ? 20 : 0) - 10;
          const y = 70 + r * 52;
          return `<path d="M${x - 16} ${y}A16 16 0 0 1 ${x + 16} ${y}M${x - 9} ${y}A9 9 0 0 1 ${x + 9} ${y}" fill="none" stroke="${w.corak}" stroke-width="3"/>`;
        }).join(""),
      ).join("");
      return {
        w: 200,
        h: 600,
        bawah:
          kotak(0, 0, 200, 600, w.kertas) +
          ombak +
          slot.map((s) => kotak(s.x - 5, s.y - 5, s.w + 10, s.h + 10, w.emas, ` rx="3"`)).join(""),
        slot,
        atas:
          lampion(26, 40, 0.74) +
          lampion(174, 40, 0.74) +
          T(100, 48, t.judul, 16.5, { f: G, w: 900, c: w.teks, maks: 106 }) +
          T(100, 64, t.tahun, 8.5, { w: 600, c: w.teks, maks: 106 }) +
          T(100, o.tanda ? 561 : 570, t.bawah, 10, { w: 700, c: w.teks, maks: 168 }) +
          (o.tanda ? logoKecil(100, 569, 20, w.emas) : ""),
      };
    },
  },

  merdeka: {
    id: "merdeka",
    nama: "Tujuh belasan",
    cerita: "Buat foto lomba atau acara 17 Agustus.",
    jumlah: 4,
    naskah: "keluarga",
    geng: "kantor",
    latarContoh: ["#8FD0FF", "#FFD86B", "#8FD0FF", "#FFD86B"],
    warna: [
      {
        id: "merahputih",
        nama: "Merah putih",
        atas: C.merah,
        bawah: "#FFFFFF",
        teks: C.merah,
        bendera: C.kuning,
      },
      {
        id: "putihmerah",
        nama: "Putih penuh",
        atas: "#FFFFFF",
        bawah: "#FFFFFF",
        teks: C.merah,
        bendera: C.merah,
      },
    ],
    isian: [
      { id: "judul", label: "Judul", awal: "DIRGAHAYU", maks: 14 },
      { id: "juara", label: "Bawah judul", awal: "Juara 1 makan kerupuk", maks: 34 },
    ],
    buat: (w, t, o) => {
      const slot = baris(4, 20, 38, 160, 112, 10);
      return {
        w: 200,
        h: 600,
        bawah:
          kotak(0, 0, 200, 300, w.atas) +
          kotak(0, 300, 200, 300, w.bawah) +
          deret(
            7,
            (i) =>
              `<path d="M${-8 + i * 31} 0h30l-15 25z" fill="${i % 2 ? (w.id === "merahputih" ? "#FFFFFF" : C.kuning) : w.bendera}"/>`,
          ).join("") +
          slot.map((s) => kotak(s.x - 4, s.y - 4, s.w + 8, s.h + 8, "#fff")).join(""),
        slot,
        atas:
          T(100, 549, t.judul, 24, { f: G, w: 900, c: w.teks, maks: 172 }) +
          T(100, 566, t.juara, 10, { w: 700, c: w.teks, maks: 172 }) +
          (o.tanda ? logoKecil(100, 573, 18, C.tinta) : ""),
      };
    },
  },

  hajatan: {
    id: "hajatan",
    nama: "Hajatan",
    cerita: "Pakai hiasan janur, buat nikahan, lamaran, atau syukuran.",
    jumlah: 3,
    naskah: "berdua",
    geng: "pasangan",
    latarContoh: ["#F2B8C6", "#D9E27A", "#8FD0FF"],
    warna: [
      {
        id: "gading",
        nama: "Krem",
        kertas: "#FFF7DF",
        garis: "#E6D08A",
        janur1: "#F2C230",
        janur2: "#D9E27A",
        tangkai: "#C99A1A",
        teks: "#7A2230",
      },
      {
        id: "marun",
        nama: "Marun",
        kertas: "#7A2230",
        garis: "#E3B95A",
        janur1: "#F2C230",
        janur2: "#FFE08A",
        tangkai: "#E3B95A",
        teks: "#FFF3D6",
      },
      {
        id: "daun",
        nama: "Hijau",
        kertas: "#E4EFDD",
        garis: "#A9C39B",
        janur1: "#7FAE6B",
        janur2: "#A9C98F",
        tangkai: "#4E7A4A",
        teks: "#23452B",
      },
      {
        id: "langit",
        nama: "Biru muda",
        kertas: "#DDEEFF",
        garis: "#9FC6EC",
        janur1: "#F2C230",
        janur2: "#FFE08A",
        tangkai: "#C99A1A",
        teks: "#123E7C",
      },
      {
        id: "malam",
        nama: "Biru tua",
        kertas: "#17181C",
        garis: "#B8892B",
        janur1: "#E3B95A",
        janur2: "#B8892B",
        tangkai: "#8A6A22",
        teks: "#F7E7BE",
      },
    ],
    isian: [
      { id: "nama", label: "Nama acara", awal: "Rani & Dimas", maks: 30 },
      { id: "waktu", label: "Tempat dan tanggal", awal: "Bandung, 12 Juni 2027", maks: 44 },
      { id: "kaki1", label: "Baris bawah 1", awal: "Terima kasih atas", maks: 40 },
      { id: "kaki2", label: "Baris bawah 2", awal: "doa dan kehadirannya", maks: 40 },
    ],
    buat: (w, t, o) => {
      const slot = baris(3, 30, 82, 140, 130, 18);
      return {
        w: 200,
        h: 600,
        bawah:
          kotak(0, 0, 200, 600, w.kertas) +
          [0, 1]
            .map(
              (k) =>
                `<g transform="${k ? "translate(200 0) scale(-1 1)" : "translate(0 0)"}"><path d="M0 62Q16 126 6 208" fill="none" stroke="${w.tangkai}" stroke-width="2.5"/>${deret(9, (i) => `<path d="M${b(6 + Math.sin(i / 3) * 7)} ${72 + i * 14}q13 4 17 20q-12 -2 -17 -12z" fill="${i % 2 ? w.janur1 : w.janur2}"/>`).join("")}</g>`,
            )
            .join("") +
          slot
            .map((s) =>
              kotak(s.x - 6, s.y - 6, s.w + 12, s.h + 12, "#fff", ` stroke="${w.garis}" stroke-width="1"`),
            )
            .join(""),
        slot,
        atas:
          T(100, 46, t.nama, 21, { f: G, w: 800, c: w.teks, maks: 180 }) +
          T(100, 62, t.waktu, 8.8, { w: 600, c: w.teks, maks: 180 }) +
          T(100, 541, t.kaki1, 9.5, { w: 600, c: w.teks, maks: 172 }) +
          T(100, 555, t.kaki2, 9.5, { w: 600, c: w.teks, maks: 172 }) +
          (o.tanda ? logoKecil(100, 566, 19, w.teks) : ""),
      };
    },
  },
  sebelahan: {
    id: "sebelahan",
    nama: "Sebelahan",
    cerita: "Buat foto berdua dari dua tempat yang beda.",
    jumlah: 8,
    naskah: "berdua",
    geng: "pasangan",
    latarContoh: [C.merah, C.biru],
    warna: WARNA_SEBELAHAN,
    isian: [
      { id: "kiri", label: "Nama yang kiri", awal: "Kamu", maks: 18 },
      { id: "kanan", label: "Nama yang kanan", awal: "Dia", maks: 18 },
      { id: "bawah", label: "Tulisan bawah", awal: TANGGAL, maks: 60 },
    ],
    buat: frameSebelahan,
  },
};
export const DAFTAR_FRAME: readonly Frame[] = (
  [
    "polos",
    "bukber",
    "struk",
    "lebaran",
    "spanduk",
    "kaleng",
    "wisuda",
    "mudik",
    "konser",
    "ultah",
    "koran",
    "rapor",
    "ktp",
    "pasfoto",
    "imlek",
    "hajatan",
    "merdeka",
  ] as const
).map((id) => FRAME[id]);

export const cariFrame = (id: string | null | undefined): Frame | null =>
  DAFTAR_FRAME.find((f) => f.id === id) ?? null;
export const tanggalPanjang = (d = new Date()) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(d);
export function isianAwal(f: { isian: readonly Isian[] }, tanggal: string): Record<string, string> {
  return Object.fromEntries(f.isian.map((i) => [i.id, i.awal.replace(TANGGAL, tanggal)]));
}

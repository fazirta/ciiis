import { C, T, round, place, line } from "./art/base";
import {
  LEAF,
  STAR,
  airmail,
  chatBubble,
  chatPaper,
  daisies,
  gingham,
  lyric,
  postmark,
  stamp,
  ticks,
} from "./art/frame-art";
import { smallLogo } from "./art/logo";
import { barcode, circle, flowerPath, rect, times, twoLines, zigzag } from "./art/shapes";
import { CALENDAR_MONTHS, WEEKDAYS, calendarDays, calendarMonth, shortDate } from "./calendar";
import { PROP } from "./art/props";
import type { CrewName } from "./art/people";
import type { ThemeId } from "./themes";
import type { FilterId } from "./render/filters";

export type Slot = {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  shape?: "flower";
  tilt?: number;
  photo: number;
};

export const isRound = (s: Slot) => !!s.shape || (s.r ?? 0) >= 40;

export type FrameArt = { w: number; h: number; back: string; slots: Slot[]; front: string };
export type FrameColor = { id: string; name: string } & Record<string, string>;
export type Field = { id: string; label: string; initial: string; max: number; choices?: readonly string[] };

export type FrameId =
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
  | "kalender"
  | "film"
  | "bunga"
  | "perangko"
  | "karaoke"
  | "grup"
  | "halalbihalal"
  | "duo";

export type Frame = {
  id: FrameId;
  name: string;
  story: string;
  count: 1 | 3 | 4 | 8;
  theme: ThemeId;
  crew: CrewName;
  sampleBackdrops: readonly string[];
  filter?: FilterId;
  colors: readonly FrameColor[];
  fields: readonly Field[];
  draw: (color: FrameColor, t: Record<string, string>, o: { watermark: boolean }) => FrameArt;
};

const column = (n: number, x: number, y: number, w: number, h: number, gap: number, r?: number): Slot[] =>
  times(n, (i) => ({ x, y: y + i * (h + gap), w, h, photo: i, ...(r ? { r } : {}) }));
const G = "Gabarito" as const;
export const DATE_TOKEN = "{date}";
const MONTH_TOKEN = "{month}";

const CATFISH = `<path d="M-30 0C-24 -11 -6 -12 6 -8C16 -5 22 -3 30 -9C28 -3 28 3 30 9C22 3 16 5 6 8C-6 12 -24 11 -30 0Z" fill="#3B4A54"/><path d="M-26 4C-16 10 -2 9 8 6C-2 12 -20 13 -26 4Z" fill="#9FB3BE"/><circle cx="-21" cy="-3" r="1.8" fill="#fff"/><path d="M-29 1C-36 2 -38 8 -37 12M-28 3C-32 7 -31 12 -29 15M-29 -1C-36 -4 -39 -8 -38 -12" fill="none" stroke="#3B4A54" stroke-width="1.6" stroke-linecap="round"/><path d="M-4 -10L6 -15L10 -8Z" fill="#3B4A54"/>`;
const CHICKEN = `<path d="M-14 -2C-20 -12 -16 -22 -9 -23C-5 -23 -4 -18 -3 -14C2 -8 10 -10 13 -20C22 -18 22 0 12 8C4 14 -10 12 -14 -2Z" fill="#C8501E"/><path d="M13 -20C18 -26 28 -22 26 -12C25 -4 20 0 16 2C20 -8 18 -14 13 -20Z" fill="${C.green}"/><path d="M-13 -22C-17 -29 -12 -29 -11 -26C-11 -31 -6 -31 -6 -26C-3 -29 -2 -24 -5 -22Z" fill="${C.red}"/><path d="M-16 -17L-23 -14L-15 -13Z" fill="${C.yellow}"/><path d="M-14 -12Q-17 -6 -12 -7Z" fill="${C.red}"/><circle cx="-11" cy="-17" r="1.4" fill="${C.ink}"/><path d="M-3 11V20M5 10V20M-7 20H0M1 20H8" fill="none" stroke="${C.yellow}" stroke-width="2.2" stroke-linecap="round"/>`;

export const DUO_COLORS: readonly FrameColor[] = [
  { id: "white", name: "Putih", paper: "#FFFFFF", text: C.ink },
  { id: "black", name: "Hitam", paper: C.ink, text: "#FFFFFF" },
  { id: "yellow", name: "Kuning", paper: C.yellow, text: C.ink },
  { id: "pink", name: "Pink", paper: "#FFB3C1", text: "#7A2230" },
  { id: "navy", name: "Biru tua", paper: "#1C2350", text: "#FFFFFF" },
];
export const DUO_BOX = { w: 186, h: 121 } as const;
export function duoFrame(color: FrameColor, t: Record<string, string>, o: { watermark: boolean }): FrameArt {
  const { w: boxW, h } = DUO_BOX;
  return {
    w: 400,
    h: 600,
    back: rect(0, 0, 400, 600, color.paper),
    slots: times(8, (i) => ({
      x: i % 2 ? 200 : 14,
      y: 14 + Math.floor(i / 2) * (h + 6),
      w: i % 2 ? boxW : boxW + 0.7,
      h,
      photo: i,
    })),
    front:
      T(107, 548, t.left, 17, { f: G, w: 800, c: color.text, max: 180 }) +
      T(293, 548, t.right, 17, { f: G, w: 800, c: color.text, max: 180 }) +
      T(200, 567, t.bottom, 10.5, { w: 600, c: color.text, max: 372 }) +
      (o.watermark ? smallLogo(200, 573, 20, color.text) : ""),
  };
}

export const FRAMES: Record<FrameId, Frame> = {
  polos: {
    id: "polos",
    name: "Polos",
    story: "Frame polos isi 4 foto. Banyak pilihan warnanya.",
    count: 4,
    theme: "pasfoto",
    crew: "campus",
    sampleBackdrops: [C.red, C.blue, C.red, C.blue],
    colors: [
      { id: "white", name: "Putih", paper: "#FFFFFF", text: C.ink },
      { id: "black", name: "Hitam", paper: C.ink, text: "#FFFFFF" },
      { id: "red", name: "Merah", paper: C.red, text: "#FFFFFF" },
      { id: "blue", name: "Biru", paper: C.blue, text: C.ink },
      { id: "yellow", name: "Kuning", paper: C.yellow, text: C.ink },
      { id: "pink", name: "Pink", paper: "#FFB3C1", text: "#7A2230" },
      { id: "mint", name: "Hijau", paper: "#BFE3B4", text: "#15472F" },
      { id: "purple", name: "Ungu", paper: "#CDB8FF", text: "#33186B" },
    ],
    fields: [{ id: "bottom", label: "Tulisan bawah", initial: DATE_TOKEN, max: 40 }],
    draw: (color, t, o) => ({
      w: 200,
      h: 600,
      back: rect(0, 0, 200, 600, color.paper),
      slots: column(4, 12, 12, 176, 125, 6),
      front: o.watermark
        ? smallLogo(100, 544, 30, color.text) +
          T(100, 590, t.bottom, 8.5, { c: color.text, w: 500, max: 176 })
        : T(100, 571, t.bottom, 13, { c: color.text, w: 700, f: G, max: 176 }),
    }),
  },

  pasfoto: {
    id: "pasfoto",
    name: "Pas foto",
    story: "Satu lembar isi pas foto ukuran 4×6, 3×4, dan 2×3.",
    count: 4,
    theme: "sendiri",
    crew: "solo",
    sampleBackdrops: [C.red, C.red, C.red, C.red],
    colors: [
      { id: "white", name: "Putih", paper: "#FFFFFF", line: "#C9D0D7", text: C.ink },
      { id: "red", name: "Merah", paper: C.red, line: "#FFFFFF", text: "#FFFFFF" },
      { id: "blue", name: "Biru", paper: C.blue, line: "#FFFFFF", text: C.ink },
    ],
    fields: [{ id: "bottom", label: "Tulisan bawah", initial: "foto KTP gagal", max: 48 }],
    draw: (color, t, o) => {
      const slots: Slot[] = [
        { x: 18, y: 18, w: 172, h: 236, photo: 0 },
        { x: 210, y: 18, w: 172, h: 236, photo: 1 },
        ...times(3, (i) => ({ x: 18 + i * 125, y: 276, w: 114, h: 150, photo: i + 1 })),
        ...times(4, (i) => ({ x: 18 + i * 93.67, y: 448, w: 83, h: 112, photo: i })),
      ];
      return {
        w: 400,
        h: 600,
        back:
          rect(0, 0, 400, 600, color.paper) +
          slots
            .map((s) =>
              rect(s.x - 3, s.y - 3, s.w + 6, s.h + 6, "#fff", ` stroke="${color.line}" stroke-width=".9"`),
            )
            .join(""),
        slots,
        front:
          T(18, 588, t.bottom, 11, { a: "start", c: color.text, max: o.watermark ? 280 : 364 }) +
          (o.watermark ? smallLogo(347, 571, 21, color.text) : ""),
      };
    },
  },

  struk: {
    id: "struk",
    name: "Struk",
    story: "Modelnya kayak struk belanja, fotonya otomatis hitam putih.",
    count: 3,
    theme: "nongkrong",
    crew: "office",
    sampleBackdrops: ["#FFD86B", "#8FD0FF", "#F2B8C6"],
    filter: "receipt",
    colors: [
      { id: "white", name: "Putih", paper: "#FFFFFF", text: C.ink },
      { id: "yellow", name: "Kuning", paper: "#FFF1A8", text: C.ink },
      { id: "pink", name: "Pink", paper: "#FFD9DF", text: C.ink },
    ],
    fields: [
      { id: "cashier", label: "Nama kasir", initial: "DIRI SENDIRI", max: 24 },
      { id: "time", label: "Tanggal", initial: DATE_TOKEN, max: 30 },
      { id: "item1", label: "Barang pertama", initial: "KETAWA LEPAS", max: 20 },
      { id: "item2", label: "Barang kedua", initial: "JANJI NGOPI LAGI", max: 20 },
      { id: "total", label: "Total", initial: "KENANGAN", max: 14 },
    ],
    draw: (color, t, o) => {
      const mono = { f: "Mono", w: 500, c: color.text } as const;
      const items = [
        [t.item1, "4 x"],
        ["GANTI GAYA", "3 x"],
        ["FOTO MEREM", "1 x"],
        [t.item2, "1 x"],
      ];
      return {
        w: 200,
        h: 600,
        back: zigzag(200, 600, 20, color.paper),
        slots: column(3, 14, 84, 172, 112, 6),
        front:
          (o.watermark
            ? smallLogo(100, 18, 30, color.text)
            : T(100, 42, "STRUK FOTO", 19, { f: G, w: 900, c: color.text })) +
          T(100, 62, `KASIR: ${t.cashier}`.toUpperCase(), 7.5, { ...mono, max: 172 }) +
          T(100, 73, t.time.toUpperCase(), 7.5, { ...mono, max: 172 }) +
          `<path d="M14 446H186M14 514H186" fill="none" stroke="${color.text}" stroke-width="1" stroke-dasharray="3 3"/>` +
          items
            .map(
              ([a, n], i) =>
                T(14, 461 + i * 13.5, a.toUpperCase(), 7.8, { ...mono, a: "start", max: 104 }) +
                T(140, 461 + i * 13.5, n, 7.8, { ...mono, a: "end" }) +
                T(186, 461 + i * 13.5, "0", 7.8, { ...mono, a: "end" }),
            )
            .join("") +
          T(14, 530, "TOTAL", 11, { ...mono, a: "start", w: 700 }) +
          T(186, 530, t.total.toUpperCase(), 11, { ...mono, a: "end", w: 700, max: 118 }) +
          barcode(41, 542, 26, 2.13, color.text) +
          T(100, 582, "KENANGAN TIDAK DAPAT DITUKAR", 6.8, mono),
      };
    },
  },

  bukber: {
    id: "bukber",
    name: "Bukber",
    story: "Buat foto bukber bareng temen atau keluarga.",
    count: 4,
    theme: "bukber",
    crew: "campus",
    sampleBackdrops: ["#FF9E5E", "#F2B8C6", "#8FB8FF", "#FFD86B"],
    colors: [
      { id: "navy", name: "Malam", paper: "#1C2350", text: "#FFFFFF", accent: "#FFD86B" },
      { id: "sunset", name: "Magrib", paper: "#E8542F", text: "#FFFFFF", accent: "#FFE08A" },
      { id: "syrup", name: "Sirup", paper: "#9C1230", text: "#FFFFFF", accent: "#FFC2CC" },
      { id: "mint", name: "Pandan", paper: "#0F5B3E", text: "#FFFFFF", accent: "#D9E27A" },
    ],
    fields: [
      { id: "title", label: "Judul", initial: "BUKBER", max: 14 },
      { id: "sub", label: "Bawah judul", initial: "akhirnya, bukan wacana", max: 26 },
      { id: "footer1", label: "Baris bawah 1", initial: "Wacana di grup: 4 bulan", max: 38 },
      { id: "footer2", label: "Baris bawah 2", initial: "Yang datang: lengkap", max: 38 },
    ],
    draw: (color, t, o) => ({
      w: 200,
      h: 600,
      back:
        rect(0, 0, 200, 600, color.paper) +
        `<path d="M170 25A20 20 0 1 0 179 53A16.5 16.5 0 0 1 170 25Z" fill="${color.accent}"/>` +
        [
          [24, 20, 1.6],
          [70, 13, 1.2],
          [112, 27, 1.8],
          [132, 13, 1.2],
          [186, 74, 1.4],
        ]
          .map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="${s}" fill="#fff"/>`)
          .join(""),
      slots: column(4, 14, 82, 172, 110, 6),
      front:
        T(14, 54, t.title, 27, { f: G, w: 900, c: color.text, a: "start", max: 126 }) +
        T(14, 70, t.sub, 11, { c: color.accent, a: "start", w: 700, max: 136 }) +
        T(14, 564, t.footer1, 9, { c: color.text, w: 600, a: "start", max: o.watermark ? 108 : 172 }) +
        T(14, 578, t.footer2, 9, { c: color.text, w: 600, a: "start", max: o.watermark ? 108 : 172 }) +
        (o.watermark ? smallLogo(156, 560, 18, color.text) : ""),
    }),
  },

  lebaran: {
    id: "lebaran",
    name: "Lebaran",
    story: "Buat foto lebaran bareng keluarga besar.",
    count: 3,
    theme: "lebaran",
    crew: "lebaran",
    sampleBackdrops: ["#EAF4E4", "#FFE9A8", "#BFE3D0"],
    colors: [
      {
        id: "green",
        name: "Hijau",
        paper: "#0F5B3E",
        border: "#F6D44B",
        text: "#FFF3C9",
        muted: "#CBE3CF",
      },
      {
        id: "yellow",
        name: "Kuning",
        paper: "#F6D44B",
        border: "#0F5B3E",
        text: "#0F3D2A",
        muted: "#2B5B41",
      },
      { id: "blue", name: "Biru", paper: "#123E7C", border: "#FFE08A", text: "#FFF3C9", muted: "#BFD3F2" },
      {
        id: "white",
        name: "Putih",
        paper: "#FFFFFF",
        border: "#0F5B3E",
        text: "#0F5B3E",
        muted: "#3F6B55",
      },
    ],
    fields: [
      { id: "title1", label: "Judul baris 1", initial: "Mohon maaf", max: 16 },
      { id: "title2", label: "Judul baris 2", initial: "lahir & batin", max: 16 },
      { id: "family", label: "Nama keluarga", initial: "Keluarga Besar H. Ciiis", max: 34 },
      { id: "year", label: "Tahun", initial: "Idulfitri 1448 H", max: 30 },
    ],
    draw: (color, t, o) => {
      const slots = column(3, 17, 80, 166, 138, 14, 69);
      return {
        w: 200,
        h: 600,
        back:
          rect(0, 0, 200, 600, color.paper) +
          place(25, 33, 0.62, PROP.ketupat("#F6D44B", "#8CBF3F"), 0) +
          place(175, 33, 0.62, PROP.ketupat("#F6D44B", "#8CBF3F"), 0) +
          slots.map((s) => rect(s.x - 4, s.y - 4, s.w + 8, s.h + 8, color.border, ` rx="73"`)).join(""),
        slots,
        front:
          T(100, 34, t.title1, 17, { f: G, w: 800, c: color.text, max: 104 }) +
          T(100, 53, t.title2, 17, { f: G, w: 800, c: color.text, max: 104 }) +
          T(100, o.watermark ? 555 : 562, t.family, 11, { w: 700, c: color.text, max: 172 }) +
          T(100, o.watermark ? 568 : 577, t.year, 9.5, { w: 500, c: color.muted, max: 172 }) +
          (o.watermark ? smallLogo(100, 574, 17, color.muted) : ""),
      };
    },
  },

  mudik: {
    id: "mudik",
    name: "Karcis mudik",
    story: "Modelnya kayak tiket kereta. Kota asal dan tujuannya bisa diganti.",
    count: 3,
    theme: "keluarga",
    crew: "besties",
    sampleBackdrops: ["#8FD0FF", "#FFD86B", "#F2B8C6"],
    colors: [
      { id: "orange", name: "Jingga", paper: "#FFEFD2", primary: "#E8542F", text: "#2B1A15" },
      { id: "green", name: "Hijau", paper: "#EAF4E4", primary: "#1E8A5A", text: "#12301F" },
      { id: "blue", name: "Biru", paper: "#E3F1FF", primary: "#0059B3", text: "#10233A" },
    ],
    fields: [
      { id: "from", label: "Berangkat dari", initial: "Jakarta", max: 16 },
      { id: "to", label: "Tujuan", initial: "Rumah Ibu", max: 16 },
      { id: "class", label: "Kelas", initial: "Berdiri, dekat pintu", max: 30 },
      { id: "luggage", label: "Bawaan", initial: "3 kardus, 1 rice cooker", max: 34 },
      { id: "time", label: "Tanggal", initial: DATE_TOKEN, max: 30 },
    ],
    draw: (color, t, o) => ({
      w: 200,
      h: 600,
      back:
        `<path d="M0 0H200V100a8 8 0 0 0 0 16V484a8 8 0 0 0 0 16V600H0V500a8 8 0 0 0 0 -16V116a8 8 0 0 0 0 -16Z" fill="${color.paper}"/>` +
        rect(0, 0, 200, 34, color.primary) +
        `<path d="M12 108H188M12 492H188" fill="none" stroke="${color.primary}" stroke-width="1.6" stroke-dasharray="4 4"/>`,
      slots: column(3, 14, 122, 172, 114, 8),
      front:
        T(14, 23, "KARCIS MUDIK", 16, { f: G, w: 900, c: "#fff", a: "start" }) +
        T(186, 22, "No. 001", 8, { f: "Mono", w: 500, c: "#fff", a: "end" }) +
        T(14, 50, "DARI", 6.5, { w: 700, c: color.primary, a: "start" }) +
        T(14, 68, t.from, 16, { f: G, w: 800, c: color.text, a: "start", max: 172 }) +
        T(14, 82, "KE", 6.5, { w: 700, c: color.primary, a: "start" }) +
        T(14, 99, t.to, 16, { f: G, w: 800, c: color.text, a: "start", max: 172 }) +
        `<g transform="translate(167 72)">${`<path d="M-18 -12H12Q18 -12 19 -4L20 6H-18Z" fill="${color.primary}"/><path d="M-14 -8H-6V-2H-14ZM-3 -8H5V-2H-3ZM8 -8H12Q14.5 -8 15 -2H8Z" fill="${color.paper}"/><path d="M-15 -14H8V-19H-15Z" fill="#C8975B"/><circle cx="-9" cy="7" r="4.4" fill="${color.text}"/><circle cx="11" cy="7" r="4.4" fill="${color.text}"/><circle cx="-9" cy="7" r="1.6" fill="${color.paper}"/><circle cx="11" cy="7" r="1.6" fill="${color.paper}"/>`}</g>` +
        T(14, 510, "KELAS", 6.5, { w: 700, c: color.primary, a: "start" }) +
        T(14, 522, t.class, 10, { w: 700, c: color.text, a: "start", max: 172 }) +
        T(14, 537, "BAWAAN", 6.5, { w: 700, c: color.primary, a: "start" }) +
        T(14, 549, t.luggage, 10, { w: 700, c: color.text, a: "start", max: 172 }) +
        barcode(14, 562, 22, o.watermark ? 1.9 : 3.3, color.text) +
        T(14, 593, t.time, 6.6, { f: "Mono", w: 500, c: color.text, a: "start", max: 110 }) +
        (o.watermark ? smallLogo(154, 565, 19, color.primary) : ""),
    }),
  },

  wisuda: {
    id: "wisuda",
    name: "Wisuda",
    story: "Buat foto wisuda. Predikat dan jurusannya bisa diganti.",
    count: 4,
    theme: "wisuda",
    crew: "graduation",
    sampleBackdrops: [C.blue, C.red, C.blue, C.red],
    colors: [
      { id: "ivory", name: "Krem", paper: "#FBF3E0", gold: "#B8892B", text: "#7A2230" },
      { id: "maroon", name: "Marun", paper: "#7A2230", gold: "#E3B95A", text: "#FBF3E0" },
      { id: "blue", name: "Biru tua", paper: "#14305E", gold: "#E3B95A", text: "#FFFFFF" },
      { id: "green", name: "Hijau", paper: "#134B37", gold: "#E3B95A", text: "#FFFFFF" },
    ],
    fields: [
      { id: "title", label: "Judul", initial: "LULUS JUGA", max: 16 },
      { id: "honors", label: "Predikat", initial: "SANGAT LEGA", max: 20 },
      { id: "name", label: "Nama atau jurusan", initial: "Revisi ke-14", max: 36 },
    ],
    draw: (color, t, o) => ({
      w: 200,
      h: 600,
      back:
        rect(0, 0, 200, 600, color.paper) +
        `<rect x="7" y="7" width="186" height="586" fill="none" stroke="${color.gold}" stroke-width="2"/><rect x="11" y="11" width="178" height="578" fill="none" stroke="${color.gold}" stroke-width=".8"/>` +
        [
          [11, 11],
          [189, 11],
          [11, 589],
          [189, 589],
        ]
          .map(
            ([x, y]) =>
              `<path d="M0 -7L7 0L0 7L-7 0Z" transform="translate(${x} ${y})" fill="${color.gold}"/>`,
          )
          .join(""),
      slots: column(4, 20, 54, 160, 111, 6),
      front:
        T(100, 42, t.title, 25, { f: G, w: 800, c: color.text, max: 158 }) +
        T(100, 538, "dengan predikat", 9, { w: 500, c: color.text }) +
        T(100, 556, t.honors, 17, { f: G, w: 800, c: color.text, max: 158 }) +
        T(100, 570, t.name, 8.5, { w: 500, c: color.text, max: 158 }) +
        (o.watermark ? smallLogo(100, 573, 13, color.gold) : ""),
    }),
  },

  konser: {
    id: "konser",
    name: "Konser",
    story: "Modelnya kayak tiket konser.",
    count: 3,
    theme: "konser",
    crew: "concert",
    sampleBackdrops: ["#FF7EB6", "#FFE94A", "#45D6C5"],
    colors: [
      { id: "purple", name: "Ungu", paper: "#7B2FF2", title: "#FFE94A", text: "#FFFFFF", muted: "#DCC8FF" },
      { id: "pink", name: "Pink", paper: "#FF4F9A", title: "#FFFFFF", text: "#FFFFFF", muted: "#FFD6E7" },
      { id: "black", name: "Hitam", paper: C.ink, title: "#45D6C5", text: "#FFFFFF", muted: "#B9C2CB" },
      { id: "lime", name: "Lime", paper: "#C8F04B", title: C.ink, text: C.ink, muted: "#45551A" },
    ],
    fields: [
      { id: "title", label: "Judul", initial: "BARIS DEPAN", max: 18 },
      { id: "category", label: "Kategori", initial: "SUARA SERAK", max: 22 },
      { id: "seat", label: "Kursi", initial: "BERDIRI TERUS", max: 22 },
    ],
    draw: (color, t, o) => ({
      w: 200,
      h: 600,
      back:
        `<path d="M0 0H200V489a11 11 0 0 0 0 22V600H0V511a11 11 0 0 0 0 -22Z" fill="${color.paper}"/>` +
        `<path d="M16 500H184" fill="none" stroke="${color.text}" stroke-width="2" stroke-dasharray="5 5" opacity=".7"/>`,
      slots: column(3, 14, 48, 172, 140, 8),
      front:
        T(100, 35, t.title, 25, { f: G, w: 900, c: color.title, max: 172 }) +
        T(16, 527, "KATEGORI", 7, { a: "start", c: color.muted, w: 700 }) +
        T(16, 543, t.category, 13.5, { a: "start", c: color.text, w: 800, max: 168 }) +
        T(16, 563, "KURSI", 7, { a: "start", c: color.muted, w: 700 }) +
        T(16, 579, t.seat, 13.5, { a: "start", c: color.text, w: 800, max: o.watermark ? 98 : 168 }) +
        (o.watermark ? smallLogo(155, 562, 18, color.title) : ""),
    }),
  },

  ultah: {
    id: "ultah",
    name: "Ulang tahun",
    story: "Buat foto ulang tahun. Nama dan umurnya bisa diganti.",
    count: 4,
    theme: "ultah",
    crew: "besties",
    sampleBackdrops: ["#8FD0FF", "#F2B8C6", "#FFD86B", C.red],
    colors: [
      {
        id: "pink",
        name: "Pink",
        paper: "#FF8FA8",
        box: "#FFA5B8",
        title: "#FFFFFF",
        text: "#5A1226",
        ribbon: C.yellow,
      },
      {
        id: "sky",
        name: "Biru muda",
        paper: "#58B9FF",
        box: "#74C6FF",
        title: "#FFFFFF",
        text: "#0B2E4D",
        ribbon: C.yellow,
      },
      {
        id: "yellow",
        name: "Kuning",
        paper: "#FFC414",
        box: "#FFD04A",
        title: "#FFFFFF",
        text: "#4A3200",
        ribbon: C.blue,
      },
    ],
    fields: [
      { id: "name", label: "Yang ulang tahun", initial: "TAMBAH UMUR", max: 16 },
      { id: "age", label: "Umur", initial: "Umur: rahasia", max: 28 },
      { id: "wish", label: "Harapan", initial: "Traktirannya ditunggu", max: 38 },
    ],
    draw: (color, t, o) => ({
      w: 200,
      h: 600,
      back:
        rect(0, 0, 200, 600, color.paper) +
        times(15, (r) =>
          times(5, (c) => ((r + c) % 2 ? "" : rect(c * 40, r * 40, 40, 40, color.box))).join(""),
        ).join("") +
        `<path d="M-4 0Q50 26 100 8T204 0" fill="none" stroke="${color.title}" stroke-width="1.6"/>` +
        times(
          8,
          (i) =>
            `<path d="M-7 0H7L0 13Z" transform="translate(${10 + i * 26} ${round([8, 13, 14.5, 12, 9, 7.5, 7, 4][i])})" fill="${[color.ribbon, color.title, C.green][i % 3]}"/>`,
        ).join(""),
      slots: column(4, 14, 68, 172, 113, 6),
      front:
        T(100, 57, t.name, 24, {
          f: G,
          w: 900,
          c: color.title,
          max: 172,
          outline: color.text,
          outlineWidth: 4,
        }) +
        T(100, 560, t.age, 14, { f: G, w: 800, c: color.text, max: 172 }) +
        T(100, 574, t.wish, 9, { w: 600, c: color.text, max: 172 }) +
        (o.watermark ? smallLogo(100, 579, 15, color.text) : ""),
    }),
  },

  spanduk: {
    id: "spanduk",
    name: "Spanduk lele",
    story: "Modelnya kayak spanduk tenda pecel lele.",
    count: 3,
    theme: "nongkrong",
    crew: "campus",
    sampleBackdrops: ["#8FD0FF", "#FFD86B", "#F2B8C6"],
    colors: [
      {
        id: "white",
        name: "Kain putih",
        paper: "#FFFDF5",
        fold: "#EFE9D8",
        first: "#D8161B",
        second: "#0B57A8",
        third: "#0E8A45",
        edge: "#FFD400",
      },
      {
        id: "yellow",
        name: "Kain kuning",
        paper: "#FFD93B",
        fold: "#F2C91C",
        first: "#D8161B",
        second: "#0B57A8",
        third: "#0B6B36",
        edge: "#FFFFFF",
      },
      {
        id: "blue",
        name: "Kain biru",
        paper: "#0B57A8",
        fold: "#094A8F",
        first: "#FF5A3C",
        second: "#FFFFFF",
        third: "#8EE36B",
        edge: "#FFE94A",
      },
    ],
    fields: [
      { id: "title", label: "Tulisan besar", initial: "KETAWA", max: 12 },
      { id: "top", label: "Tulisan atas", initial: "SEDIA", max: 18 },
      { id: "menu1", label: "Menu 1", initial: "SENYUM GORENG", max: 20 },
      { id: "menu2", label: "Menu 2", initial: "GAYA BAKAR", max: 20 },
      { id: "branch", label: "Cabang", initial: "Cabang: depan kosan", max: 34 },
    ],
    draw: (color, t, o) => ({
      w: 200,
      h: 600,
      back:
        rect(0, 0, 200, 600, color.paper) +
        [0.24, 0.52, 0.8]
          .map((x) => `<path d="M${200 * x} 0V600" fill="none" stroke="${color.fold}" stroke-width="3"/>`)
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
      slots: column(3, 14, 82, 172, 124, 22),
      front:
        T(100, 25, t.top, 13, { f: G, w: 900, c: color.second, max: 150 }) +
        T(100, 67, t.title, 43, {
          f: G,
          w: 900,
          c: color.first,
          max: 164,
          outline: color.edge,
          outlineWidth: 6,
        }) +
        T(100, 222.5, t.menu1, 14, { f: G, w: 900, c: color.third, max: 170 }) +
        T(100, 368.5, t.menu2, 14, { f: G, w: 900, c: color.second, max: 170 }) +
        place(46, 541, 1, CATFISH) +
        place(156, 541, 0.95, CHICKEN) +
        T(100, 543, "&", 20, { f: G, w: 900, c: color.first }) +
        T(100, o.watermark ? 574 : 582, t.branch, 10, { w: 800, c: color.second, max: 160 }) +
        (o.watermark ? smallLogo(100, 579, 15, color.first) : ""),
    }),
  },

  kaleng: {
    id: "kaleng",
    name: "Kaleng kerupuk",
    story: "Modelnya kayak kaleng kerupuk di warung.",
    count: 3,
    theme: "kos",
    crew: "besties",
    sampleBackdrops: ["#FFD86B", "#F2B8C6", "#D9E27A"],
    colors: [
      { id: "blue", name: "Biru", paper: "#1767C9", light: "#2F86EC", line: "#FFFFFF", accent: "#FFD400" },
      {
        id: "green",
        name: "Hijau",
        paper: "#127A4B",
        light: "#1F9A62",
        line: "#FFFFFF",
        accent: "#FFD400",
      },
      {
        id: "red",
        name: "Merah",
        paper: "#C5161B",
        light: "#E2353A",
        line: "#FFFFFF",
        accent: "#FFD400",
      },
    ],
    fields: [
      { id: "brand", label: "Merek", initial: "KERUPUK", max: 12 },
      { id: "flavor", label: "Rasa", initial: "rasa micin", max: 24 },
      { id: "content", label: "Tulisan bawah", initial: "Isi: satu geng", max: 34 },
    ],
    draw: (color, t, o) => {
      const slots = column(3, 26, 104, 148, 128, 14, 64);
      return {
        w: 200,
        h: 600,
        back:
          rect(0, 0, 200, 600, color.paper) +
          rect(0, 0, 200, 40, "#D5DBE1") +
          rect(0, 34, 200, 7, "#AEB7C0") +
          `<rect x="58" y="10" width="84" height="15" rx="7.5" fill="#BCC5CE"/><rect x="66" y="14" width="68" height="4" rx="2" fill="#EEF1F4"/>` +
          `<rect x="9" y="50" width="182" height="541" rx="10" fill="none" stroke="${color.line}" stroke-width="2.6"/><rect x="14" y="55" width="172" height="531" rx="7" fill="${color.light}"/>` +
          slots
            .map(
              (s) =>
                rect(s.x - 6, s.y - 6, s.w + 12, s.h + 12, color.line, ` rx="70"`) +
                rect(s.x - 2.5, s.y - 2.5, s.w + 5, s.h + 5, color.paper, ` rx="66.5"`),
            )
            .join(""),
        slots,
        front:
          T(100, 82, t.brand, 24, {
            f: G,
            w: 900,
            c: color.accent,
            max: 150,
            outline: color.paper,
            outlineWidth: 4,
          }) +
          T(100, 94, t.flavor, 9, { w: 700, c: color.line, max: 150 }) +
          [173, 173 + 142]
            .map(
              (y) =>
                `<path d="M20 ${y + 64}H30M170 ${y + 64}H180" fill="none" stroke="${color.accent}" stroke-width="3" stroke-linecap="round"/>`,
            )
            .join("") +
          T(100, o.watermark ? 552 : 560, t.content, 11, { w: 800, c: color.line, max: 150 }) +
          (o.watermark ? smallLogo(100, 559, 21, color.line) : ""),
      };
    },
  },

  koran: {
    id: "koran",
    name: "Koran",
    story: "Foto kamu jadi berita utama di koran.",
    count: 3,
    theme: "pasfoto",
    crew: "campus",
    sampleBackdrops: ["#C9C4B7", "#B9B4A7", "#B9B4A7"],
    filter: "newsprint",
    colors: [
      { id: "newsprint", name: "Kertas koran", paper: "#F1ECDF", text: C.ink, line: "#8A857A" },
      { id: "pink", name: "Pink", paper: "#FFDCCB", text: C.ink, line: "#A5796A" },
      { id: "white", name: "Putih", paper: "#FFFFFF", text: C.ink, line: "#9AA3AD" },
    ],
    fields: [
      { id: "name", label: "Nama koran", initial: "HARIAN CIIIS", max: 18 },
      { id: "time", label: "Tanggal", initial: DATE_TOKEN, max: 30 },
      { id: "title1", label: "Judul baris 1", initial: "HEBOH! SATU GENG", max: 22 },
      { id: "title2", label: "Judul baris 2", initial: "FOTO BARENG LAGI", max: 22 },
      {
        id: "content",
        label: "Kalimat berita",
        initial: "Warga sekitar mengaku terganggu suara ketawanya.",
        max: 80,
      },
    ],
    draw: (color, t, o) => {
      const textLines = (x: number, y: number, n: number, width: number) =>
        times(n, (i) => rect(x, y + i * 6.6, i === n - 1 ? width * 0.6 : width, 2.4, color.line)).join("");
      return {
        w: 400,
        h: 600,
        back:
          rect(0, 0, 400, 600, color.paper) +
          `<path d="M18 57H382M18 76H382" fill="none" stroke="${color.text}" stroke-width="1.5"/>`,
        slots: [
          { x: 18, y: 154, w: 364, h: 232, photo: 0 },
          { x: 18, y: 396, w: 177, h: 122, photo: 1 },
          { x: 205, y: 396, w: 177, h: 122, photo: 2 },
        ],
        front:
          T(200, 46, t.name, 41, { f: G, w: 900, c: color.text, max: 364 }) +
          T(18, 70, t.time, 9, { a: "start", w: 500, c: color.text, max: 200 }) +
          T(382, 70, "Harga eceran Rp2.000", 9, { a: "end", w: 500, c: color.text }) +
          T(200, 109, t.title1, 32, { f: G, w: 800, c: color.text, max: 364 }) +
          T(200, 142, t.title2, 32, { f: G, w: 800, c: color.text, max: 364 }) +
          T(200, 536, t.content, 11.5, { w: 700, c: color.text, max: 364 }) +
          textLines(18, 546, 7, 112) +
          textLines(144, 546, 7, 112) +
          (o.watermark ? smallLogo(324, 547, 34, color.text) : textLines(270, 546, 7, 112)),
      };
    },
  },

  rapor: {
    id: "rapor",
    name: "Rapor",
    story: "Modelnya kayak rapor sekolah. Pelajaran dan nilainya bisa kamu isi sendiri.",
    count: 4,
    theme: "pasfoto",
    crew: "campus",
    sampleBackdrops: [C.blue, C.red, C.red, C.blue],
    colors: [
      { id: "blue", name: "Biru", cover: "#0059B3", paper: "#FDFDFB", text: C.ink },
      { id: "red", name: "Merah", cover: "#B3141A", paper: "#FDFDFB", text: C.ink },
      { id: "yellow", name: "Kuning", cover: C.yellow, title: C.ink, paper: "#FDFDFB", text: C.ink },
    ],
    fields: [
      { id: "title", label: "Judul", initial: "RAPOR PERSAHABATAN", max: 24 },
      { id: "subject1", label: "Pelajaran 1", initial: "Kekompakan: 98", max: 32 },
      { id: "subject2", label: "Pelajaran 2", initial: "Datang tepat waktu: 34", max: 32 },
      { id: "subject3", label: "Pelajaran 3", initial: "Bayar utang jajan: 41", max: 32 },
      { id: "subject4", label: "Pelajaran 4", initial: "Curhat malam: 100", max: 32 },
      { id: "note", label: "Catatan wali kelas", initial: "Jangan duduk sebangku lagi.", max: 48 },
    ],
    draw: (color, t, o) => {
      const values = [t.subject1, t.subject2, t.subject3, t.subject4].map((s) => {
        const at = s.lastIndexOf(":");
        return at < 0 ? [s, ""] : [s.slice(0, at).trim(), s.slice(at + 1).trim()];
      });
      return {
        w: 400,
        h: 600,
        back:
          rect(0, 0, 400, 600, color.paper) +
          rect(0, 0, 400, 62, color.cover) +
          `<g fill="none" stroke="#AEB6BF" stroke-width="1">${times(6, (i) => `<path d="M18 ${362 + i * 33}H382"/>`).join("")}<path d="M18 362V527M298 362V527M382 362V527"/></g>`,
        slots: times(4, (i) => ({
          x: 18 + (i % 2) * 185,
          y: 78 + Math.floor(i / 2) * 136,
          w: 179,
          h: 128,
          photo: i,
        })),
        front:
          T(200, 40, t.title, 25, { f: G, w: 900, c: color.title ?? "#fff", max: 364 }) +
          T(30, 384, "Mata pelajaran", 12, { a: "start", w: 800, c: color.text }) +
          T(340, 384, "Nilai", 12, { w: 800, c: color.text }) +
          values
            .map(
              ([a, n], i) =>
                T(30, 417 + i * 33, a, 13, { a: "start", w: 500, c: color.text, max: 256 }) +
                T(340, 417 + i * 33, n, 14, { w: 800, c: Number(n) < 50 ? C.red : color.text, max: 72 }),
            )
            .join("") +
          T(18, 553, "Catatan wali kelas", 10.5, { a: "start", w: 800, c: color.text }) +
          T(18, 572, t.note, 13, { a: "start", w: 500, c: color.text, max: o.watermark ? 266 : 364 }) +
          (o.watermark ? smallLogo(340, 552, 25, color.text) : ""),
      };
    },
  },

  ktp: {
    id: "ktp",
    name: "Kartu pertemanan",
    story: "Kartu anggota geng yang modelnya kayak KTP.",
    count: 1,
    theme: "pasfoto",
    crew: "couple",
    sampleBackdrops: [C.blue],
    colors: [
      { id: "yellow", name: "Kuning", paper: "#FFE08A", ribbon: C.red, text: C.ink },
      { id: "pink", name: "Pink", paper: "#FFC9D4", ribbon: "#7A2230", text: C.ink },
      { id: "green", name: "Hijau", paper: "#CDEBC4", ribbon: "#0F5B3E", text: C.ink },
    ],
    fields: [
      { id: "crew", label: "Nama geng", initial: "ANAK KOS LANTAI DUA", max: 26 },
      { id: "since", label: "Jadi teman", initial: "KANTIN, 19-08-2024", max: 26 },
      { id: "joker", label: "Golongan receh", initial: "O", max: 12 },
      { id: "job", label: "Pekerjaan", initial: "NONGKRONG", max: 26 },
      { id: "citizenship", label: "Kewarganegaraan", initial: "WARGA GRUP WA", max: 26 },
      { id: "validUntil", label: "Berlaku hingga", initial: "SEUMUR HIDUP", max: 26 },
    ],
    draw: (color, t, o) => {
      const rows = [
        ["Nama Geng", t.crew],
        ["Jadi Teman", t.since],
        ["Golongan Receh", t.joker],
        ["Pekerjaan", t.job],
        ["Kewarganegaraan", t.citizenship],
        ["Berlaku Hingga", t.validUntil],
      ];
      return {
        w: 600,
        h: 380,
        back:
          `<rect width="600" height="380" rx="18" fill="${color.paper}"/>` +
          times(
            3,
            (i) =>
              `<circle cx="210" cy="228" r="${46 + i * 30}" fill="none" stroke="#fff" stroke-width="7" opacity=".5"/>`,
          ).join("") +
          `<path d="M0 74V18A18 18 0 0 1 18 0H582A18 18 0 0 1 600 18V74Z" fill="${color.ribbon}"/>`,
        slots: [{ x: 412, y: 92, w: 160, h: 200, photo: 0 }],
        front:
          T(300, 38, "KARTU TANDA PERTEMANAN", 25, { f: G, w: 900, c: "#fff" }) +
          T(300, 59, "Berlaku di semua tongkrongan", 12.5, { w: 600, c: "#fff" }) +
          rows
            .map(
              ([a, v], i) =>
                T(28, 116 + i * 38, a, 14, { a: "start", w: 500, c: color.text }) +
                T(158, 116 + i * 38, ":", 14, { a: "start", c: color.text }) +
                T(170, 116 + i * 38, v.toUpperCase(), 14.5, { a: "start", w: 800, c: color.text, max: 226 }),
            )
            .join("") +
          line("M432 334q12 -26 22 -4t16 -10t18 6t24 -12q-8 22 18 8", 2.4, color.text) +
          T(492, 359, "tanda tangan ketua geng", 9.5, { w: 500, c: color.text }) +
          (o.watermark ? smallLogo(60, 338, 26, color.text) : ""),
      };
    },
  },

  imlek: {
    id: "imlek",
    name: "Imlek",
    story: "Buat foto Imlek, ada lampion dan angpaonya.",
    count: 3,
    theme: "keluarga",
    crew: "besties",
    sampleBackdrops: ["#FFE08A", "#F2B8C6", "#FFE08A"],
    colors: [
      { id: "red", name: "Merah", paper: "#C4121A", pattern: "#D42A30", gold: "#FFD15C", text: "#FFF3C9" },
      { id: "gold", name: "Emas", paper: "#F3BE3E", pattern: "#F8CC62", gold: "#B3141A", text: "#7D0D12" },
    ],
    fields: [
      { id: "title", label: "Ucapan", initial: "Gong Xi Fa Cai", max: 22 },
      { id: "year", label: "Tahun", initial: "Tahun Baru Imlek 2578", max: 32 },
      { id: "bottom", label: "Tulisan bawah", initial: "Angpaonya boleh transfer", max: 38 },
    ],
    draw: (color, t, o) => {
      const slots = column(3, 20, 92, 160, 136, 14);
      const lantern = (x: number, y: number, s: number) =>
        place(
          x,
          y,
          s,
          `<path d="M0 -70V-18" fill="none" stroke="${color.gold}" stroke-width="2"/><ellipse cx="0" cy="0" rx="20" ry="16" fill="${color.id === "red" ? "#E8352F" : "#C4121A"}"/><path d="M-10 -14Q-17 0 -10 14M0 -16V16M10 -14Q17 0 10 14" fill="none" stroke="${color.id === "red" ? color.gold : "#FFD15C"}" stroke-width="1.6"/><rect x="-9" y="-20" width="18" height="5" rx="1.5" fill="${color.gold}"/><rect x="-9" y="15" width="18" height="5" rx="1.5" fill="${color.gold}"/><path d="M-4 20V32M0 20V36M4 20V32" fill="none" stroke="${color.gold}" stroke-width="1.8" stroke-linecap="round"/>`,
        );
      const waves = times(11, (r) =>
        times(6, (c) => {
          const x = c * 40 + (r % 2 ? 20 : 0) - 10;
          const y = 70 + r * 52;
          return `<path d="M${x - 16} ${y}A16 16 0 0 1 ${x + 16} ${y}M${x - 9} ${y}A9 9 0 0 1 ${x + 9} ${y}" fill="none" stroke="${color.pattern}" stroke-width="3"/>`;
        }).join(""),
      ).join("");
      return {
        w: 200,
        h: 600,
        back:
          rect(0, 0, 200, 600, color.paper) +
          waves +
          slots.map((s) => rect(s.x - 5, s.y - 5, s.w + 10, s.h + 10, color.gold, ` rx="3"`)).join(""),
        slots,
        front:
          lantern(26, 40, 0.74) +
          lantern(174, 40, 0.74) +
          T(100, 48, t.title, 16.5, { f: G, w: 900, c: color.text, max: 106 }) +
          T(100, 64, t.year, 8.5, { w: 600, c: color.text, max: 106 }) +
          T(100, o.watermark ? 561 : 570, t.bottom, 10, { w: 700, c: color.text, max: 168 }) +
          (o.watermark ? smallLogo(100, 569, 20, color.gold) : ""),
      };
    },
  },

  merdeka: {
    id: "merdeka",
    name: "Tujuh belasan",
    story: "Buat foto lomba atau acara 17 Agustus.",
    count: 4,
    theme: "keluarga",
    crew: "office",
    sampleBackdrops: ["#8FD0FF", "#FFD86B", "#8FD0FF", "#FFD86B"],
    colors: [
      {
        id: "redWhite",
        name: "Merah putih",
        top: C.red,
        bottom: "#FFFFFF",
        text: C.red,
        flag: C.yellow,
      },
      {
        id: "whiteRed",
        name: "Putih penuh",
        top: "#FFFFFF",
        bottom: "#FFFFFF",
        text: C.red,
        flag: C.red,
      },
    ],
    fields: [
      { id: "title", label: "Judul", initial: "DIRGAHAYU", max: 14 },
      { id: "winner", label: "Bawah judul", initial: "Juara 1 makan kerupuk", max: 34 },
    ],
    draw: (color, t, o) => {
      const slots = column(4, 20, 38, 160, 112, 10);
      return {
        w: 200,
        h: 600,
        back:
          rect(0, 0, 200, 300, color.top) +
          rect(0, 300, 200, 300, color.bottom) +
          times(
            7,
            (i) =>
              `<path d="M${-8 + i * 31} 0h30l-15 25z" fill="${i % 2 ? (color.id === "redWhite" ? "#FFFFFF" : C.yellow) : color.flag}"/>`,
          ).join("") +
          slots.map((s) => rect(s.x - 4, s.y - 4, s.w + 8, s.h + 8, "#fff")).join(""),
        slots,
        front:
          T(100, 549, t.title, 24, { f: G, w: 900, c: color.text, max: 172 }) +
          T(100, 566, t.winner, 10, { w: 700, c: color.text, max: 172 }) +
          (o.watermark ? smallLogo(100, 573, 18, C.ink) : ""),
      };
    },
  },

  hajatan: {
    id: "hajatan",
    name: "Hajatan",
    story: "Pakai hiasan janur, buat nikahan, lamaran, atau syukuran.",
    count: 3,
    theme: "berdua",
    crew: "couple",
    sampleBackdrops: ["#F2B8C6", "#D9E27A", "#8FD0FF"],
    colors: [
      {
        id: "ivory",
        name: "Krem",
        paper: "#FFF7DF",
        line: "#E6D08A",
        janur1: "#F2C230",
        janur2: "#D9E27A",
        stem: "#C99A1A",
        text: "#7A2230",
      },
      {
        id: "maroon",
        name: "Marun",
        paper: "#7A2230",
        line: "#E3B95A",
        janur1: "#F2C230",
        janur2: "#FFE08A",
        stem: "#E3B95A",
        text: "#FFF3D6",
      },
      {
        id: "leaf",
        name: "Hijau",
        paper: "#E4EFDD",
        line: "#A9C39B",
        janur1: "#7FAE6B",
        janur2: "#A9C98F",
        stem: "#4E7A4A",
        text: "#23452B",
      },
      {
        id: "sky",
        name: "Biru muda",
        paper: "#DDEEFF",
        line: "#9FC6EC",
        janur1: "#F2C230",
        janur2: "#FFE08A",
        stem: "#C99A1A",
        text: "#123E7C",
      },
      {
        id: "navy",
        name: "Biru tua",
        paper: "#17181C",
        line: "#B8892B",
        janur1: "#E3B95A",
        janur2: "#B8892B",
        stem: "#8A6A22",
        text: "#F7E7BE",
      },
    ],
    fields: [
      { id: "name", label: "Nama acara", initial: "Rani & Dimas", max: 30 },
      { id: "time", label: "Tempat dan tanggal", initial: "Bandung, 12 Juni 2027", max: 44 },
      { id: "footer1", label: "Baris bawah 1", initial: "Terima kasih atas", max: 40 },
      { id: "footer2", label: "Baris bawah 2", initial: "doa dan kehadirannya", max: 40 },
    ],
    draw: (color, t, o) => {
      const slots = column(3, 30, 82, 140, 130, 18);
      return {
        w: 200,
        h: 600,
        back:
          rect(0, 0, 200, 600, color.paper) +
          [0, 1]
            .map(
              (k) =>
                `<g transform="${k ? "translate(200 0) scale(-1 1)" : "translate(0 0)"}"><path d="M0 62Q16 126 6 208" fill="none" stroke="${color.stem}" stroke-width="2.5"/>${times(9, (i) => `<path d="M${round(6 + Math.sin(i / 3) * 7)} ${72 + i * 14}q13 4 17 20q-12 -2 -17 -12z" fill="${i % 2 ? color.janur1 : color.janur2}"/>`).join("")}</g>`,
            )
            .join("") +
          slots
            .map((s) =>
              rect(s.x - 6, s.y - 6, s.w + 12, s.h + 12, "#fff", ` stroke="${color.line}" stroke-width="1"`),
            )
            .join(""),
        slots,
        front:
          T(100, 46, t.name, 21, { f: G, w: 800, c: color.text, max: 180 }) +
          T(100, 62, t.time, 8.8, { w: 600, c: color.text, max: 180 }) +
          T(100, 541, t.footer1, 9.5, { w: 600, c: color.text, max: 172 }) +
          T(100, 555, t.footer2, 9.5, { w: 600, c: color.text, max: 172 }) +
          (o.watermark ? smallLogo(100, 566, 19, color.text) : ""),
      };
    },
  },
  kalender: {
    id: "kalender",
    name: "Kalender 2027",
    story: "Foto kamu jadi kalender toko, lengkap sama tanggal merah dan pasarannya.",
    count: 1,
    theme: "keluarga",
    crew: "lebaran",
    sampleBackdrops: ["#5DB7E8"],
    colors: [
      {
        id: "red",
        name: "Merah",
        paper: "#FFFFFF",
        title: "#D11A17",
        bar: "#26407A",
        text: C.ink,
        off: "#D11A17",
        muted: "#6A6A6A",
        head: "#FFFFFF",
      },
      {
        id: "green",
        name: "Hijau",
        paper: "#FFFFFF",
        title: "#0E7A47",
        bar: "#0E7A47",
        text: C.ink,
        off: "#D11A17",
        muted: "#6A6A6A",
        head: "#FFFFFF",
      },
      {
        id: "yellow",
        name: "Kuning",
        paper: "#FFF3C4",
        title: "#C4121A",
        bar: "#C4121A",
        text: C.ink,
        off: "#C4121A",
        muted: "#7A6A3A",
        head: "#FFFFFF",
      },
      {
        id: "pink",
        name: "Pink",
        paper: "#FFE3EA",
        title: "#B3204A",
        bar: "#B3204A",
        text: "#3A1420",
        off: "#D11A17",
        muted: "#8A5A68",
        head: "#FFFFFF",
      },
    ],
    fields: [
      { id: "shop", label: "Nama toko", initial: "TOKO BAHAGIA", max: 22 },
      { id: "slogan", label: "Bawah nama toko", initial: "Sedia kenangan eceran dan grosir", max: 48 },
      { id: "month", label: "Bulan", initial: MONTH_TOKEN, max: 14, choices: CALENDAR_MONTHS },
    ],
    draw: (color, t, o) => {
      const page = calendarDays(t.month);
      const rows = page.days[page.days.length - 1].row + 1;
      const pitch = rows > 5 ? 28.6 : 34;
      const x = (column: number) => 46 + column * 51.4;
      return {
        w: 400,
        h: 600,
        back:
          rect(0, 0, 400, 600, color.paper) +
          rect(0, 0, 400, 13, "#B9BEC5") +
          rect(0, 3, 400, 2.4, "#E4E7EA") +
          `<path d="M186 13a14 10 0 0 0 28 0Z" fill="#8D949C"/>` +
          rect(18.5, 80.5, 363, 253, color.title),
        slots: [{ x: 20, y: 82, w: 360, h: 250, photo: 0 }],
        front:
          T(200, 53, t.shop, 34, { f: G, w: 900, c: color.title, max: 364 }) +
          T(200, 70, t.slogan, 11, { w: 700, c: color.bar, max: 364 }) +
          T(22, 369, page.month, 33, { f: G, w: 900, c: color.bar, a: "start" }) +
          T(379, 369, page.year, 33, { f: G, w: 900, c: color.title, a: "end" }) +
          rect(20, 378, 360, 17, color.bar) +
          WEEKDAYS.map((name, i) => T(x(i), 390.2, name, 10, { w: 800, c: i ? color.head : C.yellow })).join(
            "",
          ) +
          page.days
            .map(({ day, row, column, market, off }) => {
              const y = 417 + row * pitch;
              return (
                T(x(column), y, String(day), 20, { f: G, w: 900, c: off ? color.off : color.text }) +
                T(x(column), y + 8.4, market, 6.4, { w: 600, c: off ? color.off : color.muted })
              );
            })
            .join("") +
          T(20, 590, page.legend.join("  ·  "), 8.4, {
            a: "start",
            w: 700,
            c: color.off,
            max: o.watermark ? 258 : 360,
          }) +
          (o.watermark ? smallLogo(337, 571, 26, color.title) : ""),
      };
    },
  },

  film: {
    id: "film",
    name: "Rol film",
    story: "Fotonya jadi hitam putih kayak klise film. Lingkaran merahnya buat foto favorit.",
    count: 4,
    theme: "pasfoto",
    crew: "campus",
    sampleBackdrops: ["#C9D3DC", "#E9E4DA", "#B9C4CE", "#DCD6CB"],
    filter: "mono",
    colors: [
      { id: "black", name: "Hitam", paper: "#17120F", inner: "#0F0C0A", text: "#F2A23A", pen: "#E5231F" },
      { id: "brown", name: "Cokelat", paper: "#6B3216", inner: "#4F2410", text: "#FFC27A", pen: "#FFFFFF" },
      { id: "blue", name: "Biru tua", paper: "#122A52", inner: "#0C1D3B", text: "#9CC8FF", pen: "#FF5A4F" },
    ],
    fields: [
      { id: "brand", label: "Merek film", initial: "CIIIS 400", max: 14 },
      { id: "note", label: "Tulisan tangan", initial: "yang ini!", max: 16 },
    ],
    draw: (color, t, o) => {
      const slots = column(4, 24, 22, 152, 113, 18, 2);
      const y = slots[1].y;
      return {
        w: 200,
        h: 600,
        back:
          rect(0, 0, 200, 600, color.paper) +
          times(40, (i) =>
            [6.5, 184].map((x) => rect(x, 5 + i * 15, 9.5, 6.6, "#FFFFFF", ` rx="1.8"`)).join(""),
          ).join("") +
          rect(22, 0, 156, 600, color.inner),
        slots,
        front:
          slots
            .map((s, i) => {
              const mono = { f: "Mono", w: 700, c: color.text } as const;
              const base = s.y + s.h + 8.5;
              return (
                T(26, base, t.brand.toUpperCase(), 6.8, { ...mono, a: "start", max: 60 }) +
                T(100, base, String(12 + i), 6.8, mono) +
                `<path d="M157 ${base - 5}l4 2.5l-4 2.5Z" fill="${color.text}"/>` +
                T(174, base, `${12 + i}A`, 6.8, { ...mono, a: "end" })
              );
            })
            .join("") +
          line(
            `M34 ${y + 14}C70 ${y - 9} 152 ${y - 8} 172 ${y + 26}C190 ${y + 68} 168 ${y + 112} 108 ${y + 118}C46 ${y + 122} 14 ${y + 96} 20 ${y + 52}C23 ${y + 28} 40 ${y + 8} 74 ${y - 1}`,
            4.2,
            color.pen,
          ) +
          place(118, y + 106, 1, T(0, 0, t.note, 18, { f: "Marker", w: 400, c: color.pen, max: 92 }), -6) +
          (o.watermark ? smallLogo(100, 553, 32, color.text) : ""),
      };
    },
  },

  bunga: {
    id: "bunga",
    name: "Bunga",
    story: "Jendela fotonya bentuk bunga. Tulisan di pitanya bisa diganti.",
    count: 3,
    theme: "berdua",
    crew: "besties",
    sampleBackdrops: ["#FFC414", "#8ED1FF", "#FFB3C1"],
    colors: [
      {
        id: "pink",
        name: "Pink",
        paper: "#FFF3F5",
        check: "#F0617F",
        line: "#C81E3A",
        petal: "#FFFFFF",
        core: C.yellow,
      },
      {
        id: "blue",
        name: "Biru",
        paper: "#F1F8FF",
        check: "#4AA8F0",
        line: "#0B5CAD",
        petal: "#FFFFFF",
        core: C.yellow,
      },
      {
        id: "yellow",
        name: "Kuning",
        paper: "#FFFBE6",
        check: "#FFC414",
        line: "#B8560A",
        petal: "#FFFFFF",
        core: "#F08A24",
      },
      {
        id: "green",
        name: "Hijau",
        paper: "#F3FAEC",
        check: "#7DBB5B",
        line: "#22683C",
        petal: "#FFFFFF",
        core: C.yellow,
      },
    ],
    fields: [{ id: "ribbon", label: "Tulisan di pita", initial: "Lagi mekar-mekarnya", max: 30 }],
    draw: (color, t, o) => {
      const [size, x] = [145, 27.5];
      const slots = times(3, (i): Slot => ({
        x,
        y: 19.5 + i * 165,
        w: size,
        h: size,
        shape: "flower",
        photo: i,
      }));
      const petals = (grow: number, fill: string) =>
        slots
          .map(
            (s) =>
              `<path d="${flowerPath(s.x - grow, s.y - grow, s.w + grow * 2, s.h + grow * 2)}" fill="${fill}"/>`,
          )
          .join("");
      return {
        w: 200,
        h: 600,
        back:
          gingham(200, 600, 12.5, color.paper, color.check) +
          [176, 341].map((y) => place(150, y, 1, LEAF, 18) + place(50, y, 1, LEAF, 162)).join("") +
          petals(11, color.line) +
          petals(7, "#FFFFFF"),
        slots,
        front:
          daisies(
            [
              [26, 176, 1.15, 10],
              [174, 174, 0.95, 30],
              [28, 340, 0.9, 0],
              [173, 342, 1.2, 15],
              [20, 20, 0.8, 8],
              [182, 22, 0.9, 20],
            ],
            color.line,
            color.petal,
            color.core,
          ) +
          `<path d="M20 515H180L172 531L180 547H20L28 531Z" fill="${color.line}"/>` +
          T(100, 535.8, t.ribbon, 14, { f: G, w: 800, c: "#FFFFFF", max: 132 }) +
          (o.watermark ? smallLogo(100, 557, 31, color.line) : ""),
      };
    },
  },

  perangko: {
    id: "perangko",
    name: "Perangko",
    story: "Tiga foto jadi perangko di amplop surat. Cocok buat yang lagi LDR.",
    count: 3,
    theme: "berdua",
    crew: "couple",
    sampleBackdrops: [C.red, C.yellow, C.blue],
    colors: [
      {
        id: "sky",
        name: "Biru muda",
        paper: "#E6F0FA",
        ink: "#26407A",
        rule: "#9DB4D6",
        text: C.ink,
        first: C.red,
        second: C.blue,
      },
      {
        id: "kraft",
        name: "Cokelat",
        paper: "#E3C493",
        ink: "#5A3413",
        rule: "#B28A53",
        text: "#2E1A08",
        first: C.red,
        second: "#26407A",
      },
      {
        id: "pink",
        name: "Pink",
        paper: "#FFE3EA",
        ink: "#8A1F43",
        rule: "#E5A9BB",
        text: "#3A1420",
        first: "#F0617F",
        second: "#8A1F43",
      },
    ],
    fields: [
      { id: "from", label: "Dari", initial: "Rani, Jakarta", max: 26 },
      { id: "to", label: "Buat", initial: "Dimas, Jogja", max: 26 },
      { id: "note", label: "Tulisan bawah", initial: "Jangan dilipat, isinya kangen", max: 40 },
      { id: "time", label: "Tanggal cap pos", initial: DATE_TOKEN, max: 30 },
    ],
    draw: (color, t, o) => {
      const tilts = [-2.2, 1.8, -1.4];
      const top = (i: number) => 18 + i * 144;
      const city = (text: string) => (text.split(",")[1] ?? "KANTOR POS").trim().toUpperCase();
      const address = (y: number, label: string, value: string) =>
        T(20, y - 2, label, 7.5, { a: "start", w: 700, c: color.ink }) +
        T(44, y, value, 13, { f: "Marker", a: "start", w: 400, c: color.text, max: 136 }) +
        line(`M20 ${y + 6}H180`, 0.9, color.rule);
      return {
        w: 200,
        h: 600,
        back:
          airmail(200, 600, [color.first, color.second]) +
          rect(8, 8, 184, 584, color.paper, ` rx="2"`) +
          tilts
            .map((tilt, i) =>
              place(
                100,
                top(i) + 69,
                1,
                stamp(152, 138, color.text) +
                  T(-66, 58, "CIIIS", 9, { f: G, w: 900, a: "start", c: color.ink }) +
                  T(66, 58.5, ["Rp300", "Rp500", "Rp700"][i], 11, { f: G, w: 900, a: "end", c: C.red }),
                tilt,
              ),
            )
            .join(""),
        slots: tilts.map((tilt, i) => ({ x: 34, y: top(i) + 10, w: 132, h: 103, tilt, photo: i })),
        front:
          place(91, 160, 1, postmark(city(t.from), shortDate(t.time), color.ink), -12) +
          place(89, 304, 1, postmark(city(t.to), shortDate(t.time), color.ink), 9) +
          address(478, "Dari", t.from) +
          address(505, "Buat", t.to) +
          T(100, 534, t.note, 8.6, { w: 700, c: color.ink, max: 164 }) +
          (o.watermark ? smallLogo(100, 545, 30, color.id === "sky" ? C.red : color.ink) : ""),
      };
    },
  },

  karaoke: {
    id: "karaoke",
    name: "Karaoke",
    story: "Tiap foto jadi layar karaoke. Judul, lirik, dan nilainya bisa kamu tulis sendiri.",
    count: 4,
    theme: "konser",
    crew: "besties",
    sampleBackdrops: ["#FF7A59", "#7C4DFF", "#00A6A6", "#FF4FA3"],
    colors: [
      {
        id: "purple",
        name: "Ungu",
        paper: "#1D1150",
        screen: "#0E0830",
        glow: "#FF4FA3",
        title: C.yellow,
        sung: "#43D6FF",
        muted: "#D9D0FF",
      },
      {
        id: "red",
        name: "Merah",
        paper: "#5A0A1E",
        screen: "#2E0410",
        glow: "#FF7A2F",
        title: C.yellow,
        sung: "#FFD45C",
        muted: "#FFD3DC",
      },
      {
        id: "blue",
        name: "Biru",
        paper: "#062C56",
        screen: "#03172F",
        glow: "#00A9C9",
        title: "#FFFFFF",
        sung: "#7CF0C8",
        muted: "#C7DFFA",
      },
      {
        id: "black",
        name: "Hitam",
        paper: "#161616",
        screen: "#000000",
        glow: "#DB1514",
        title: C.yellow,
        sung: C.yellow,
        muted: "#D5D5D5",
      },
    ],
    fields: [
      { id: "song", label: "Judul lagu", initial: "Fotonya Blur, ciptaan kita", max: 40 },
      { id: "lyric1", label: "Lirik foto 1", initial: "Satu, dua, tiga", max: 28 },
      { id: "lyric2", label: "Lirik foto 2", initial: "jangan merem dulu", max: 28 },
      { id: "lyric3", label: "Lirik foto 3", initial: "yang di belakang maju", max: 28 },
      { id: "lyric4", label: "Lirik foto 4", initial: "semua bilang ciiis", max: 28 },
      { id: "score", label: "Nilai", initial: "97", max: 3 },
      { id: "comment", label: "Komentar", initial: "Fals dikit, gaya total", max: 30 },
    ],
    draw: (color, t, o) => {
      const slots = column(4, 12, 58, 176, 100, 6, 5);
      const lyrics = [t.lyric1, t.lyric2, t.lyric3, t.lyric4];
      const [first, second] = twoLines(t.comment);
      const spots = [
        [10, 16, 15, color.glow],
        [186, 44, 20, color.sung],
        [30, 58, 9, color.title],
        [176, 6, 9, color.title],
        [8, 520, 20, color.sung],
        [104, 590, 26, color.glow],
        [192, 500, 14, color.title],
      ] as const;
      const shadow = (x: number, y: number, text: string, size: number, d: number, max: number) =>
        T(x + d, y + d, text, size, { f: G, w: 900, c: color.glow, max }) +
        T(x, y, text, size, { f: G, w: 900, c: color.title, max });
      return {
        w: 200,
        h: 600,
        back:
          rect(0, 0, 200, 600, color.paper) +
          spots.map(([x, y, r, fill]) => circle(x, y, r, fill, ` opacity=".2"`)).join("") +
          slots.map((s) => rect(s.x - 3, s.y - 3, s.w + 6, s.h + 6, color.screen, ` rx="7"`)).join(""),
        slots,
        front:
          shadow(100, 34.5, "KARAOKE", 34, 2, 180) +
          T(100, 49, t.song, 8.4, { w: 700, c: color.muted, max: 176 }) +
          slots
            .map(
              (s, i) =>
                (lyrics[i].trim() ? rect(s.x, s.y + 74, s.w, 26, color.screen, ` opacity=".42"`) : "") +
                lyric(100, s.y + 91.5, lyrics[i], { sung: color.sung, rest: "#FFFFFF", edge: color.screen }),
            )
            .join("") +
          T(56, 503, "NILAI KAMU", 8.5, { f: G, w: 800, c: color.muted }) +
          shadow(56, 560, t.score, 66, 2, 84) +
          times(
            5,
            (i) =>
              `<path transform="translate(${26 + i * 15} 580) scale(.62)" d="${STAR}" fill="${color.title}"/>`,
          ).join("") +
          T(144, second ? 522 : 530, first, 11.5, { f: G, w: 800, c: "#FFFFFF", max: 84 }) +
          T(144, 536, second, 11.5, { f: G, w: 800, c: "#FFFFFF", max: 84 }) +
          (o.watermark ? smallLogo(144, 549, 27, "#FFFFFF") : ""),
      };
    },
  },

  grup: {
    id: "grup",
    name: "Grup keluarga",
    story: "Modelnya kayak chat di grup keluarga. Komentarnya bisa kamu ganti.",
    count: 3,
    theme: "keluarga",
    crew: "lebaran",
    sampleBackdrops: [C.red, C.yellow, C.blue],
    colors: [
      {
        id: "blue",
        name: "Biru",
        paper: "#0B4FA0",
        chat: "#E9F1F8",
        mark: "#CFDFEC",
        mine: "#CBE4FF",
        bubble: "#FFFFFF",
        text: "#1B2430",
        muted: "#6B7785",
        soft: "#CFE2F8",
      },
      {
        id: "green",
        name: "Hijau",
        paper: "#0F6B4A",
        chat: "#EFEAE0",
        mark: "#DDD4C4",
        mine: "#D3F2C8",
        bubble: "#FFFFFF",
        text: "#1B2430",
        muted: "#6B7785",
        soft: "#CFEBDD",
      },
      {
        id: "pink",
        name: "Pink",
        paper: "#B3204A",
        chat: "#FFEFF3",
        mark: "#F7D3DD",
        mine: "#FFD0DC",
        bubble: "#FFFFFF",
        text: "#3A1420",
        muted: "#8A5A68",
        soft: "#FFD9E3",
      },
    ],
    fields: [
      { id: "group", label: "Nama grup", initial: "Keluarga Besar", max: 24 },
      { id: "members", label: "Anggota", initial: "Ibu, Bapak, Om Dedi, +14", max: 40 },
      { id: "chat1", label: "Komentar 1", initial: "Ibu: Cakep semua anak Ibu", max: 44 },
      { id: "chat2", label: "Komentar 2", initial: "Bapak: Itu di mana?", max: 44 },
      { id: "chat3", label: "Komentar 3", initial: "Om Dedi: Kok Om nggak diajak", max: 44 },
      { id: "chat4", label: "Komentar 4", initial: "Ibu: Nanti dicetak ya", max: 44 },
    ],
    draw: (color, t, o) => {
      const tops = [53, 204, 355];
      const chats = [t.chat1, t.chat2, t.chat3, t.chat4];
      const senders = Array.from(new Set(chats.map((chat) => chat.split(":")[0].trim())));
      const senderColors = [C.red, "#1E8A5A", "#B05A00", "#6B3FD4"];
      return {
        w: 200,
        h: 600,
        back:
          chatPaper(color.chat, color.mark) +
          rect(0, 0, 200, 46, color.paper) +
          circle(35, 23, 14.5, "#FFFFFF") +
          tops.map((y) => rect(52, y, 140, 113, color.mine, ` rx="9"`)).join(""),
        slots: [
          ...tops.map((y, photo) => ({ x: 56, y: y + 4, w: 132, h: 94, r: 6, photo })),
          { x: 22, y: 10, w: 26, h: 26, r: 13, photo: 0 },
        ],
        front:
          line("M13 17l-6 6l6 6", 2.4, "#FFFFFF") +
          T(56, 21, t.group, 13.5, { f: G, w: 800, a: "start", c: "#FFFFFF", max: 134 }) +
          T(56, 33, t.members, 7.4, { w: 600, a: "start", c: color.soft, max: 134 }) +
          tops
            .map(
              (y, i) =>
                T(172, y + 108.4, ["19.02", "19.03", "19.03"][i], 6.6, { a: "end", w: 600, c: color.muted }) +
                ticks(176, y + 105.6, C.blue),
            )
            .join("") +
          chats
            .map((chat, i) =>
              chatBubble([171, 322, 473, 507][i], chat, {
                bubble: color.bubble,
                text: color.text,
                name: senderColors[senders.indexOf(chat.split(":")[0].trim()) % senderColors.length],
              }),
            )
            .join("") +
          rect(8, 544, 150, 26, color.bubble, ` rx="13"`) +
          T(22, 560.4, "Ketik pesan", 9, { a: "start", w: 600, c: color.muted }) +
          circle(177, 557, 13, C.red) +
          `<path d="M171.5 551.5l12 5.5l-12 5.5l2 -5.5Z" fill="#FFFFFF"/>` +
          (o.watermark ? smallLogo(100, 575, 19, color.paper) : ""),
      };
    },
  },
  halalbihalal: {
    id: "halalbihalal",
    name: "Halal bihalal",
    story: "Buat acara halal bihalal keluarga atau kantor, lengkap sama gambar salaman.",
    count: 3,
    theme: "halalbihalal",
    crew: "lebaran",
    sampleBackdrops: ["#EAF4E4", "#FFE9A8", "#BFE3D0"],
    colors: [
      {
        id: "green",
        name: "Hijau",
        paper: "#0F5B3E",
        accent: "#F6D44B",
        text: "#FFF3C9",
        muted: "#CBE3CF",
      },
      {
        id: "yellow",
        name: "Kuning",
        paper: "#F6D44B",
        accent: "#0F5B3E",
        text: "#0F3D2A",
        muted: "#2B5B41",
      },
      {
        id: "cream",
        name: "Krem",
        paper: "#FFF7DF",
        accent: "#C99A1A",
        text: "#7A2230",
        muted: "#A5796A",
      },
      {
        id: "navy",
        name: "Biru tua",
        paper: "#123E7C",
        accent: "#FFE08A",
        text: "#FFF3C9",
        muted: "#BFD3F2",
      },
    ],
    fields: [
      { id: "title", label: "Judul", initial: "HALAL BIHALAL", max: 22 },
      { id: "event", label: "Nama acara", initial: "Keluarga Besar H. Ciiis", max: 36 },
      { id: "place", label: "Tempat", initial: "Bandung", max: 24 },
      { id: "date", label: "Tanggal", initial: DATE_TOKEN, max: 30 },
    ],
    draw: (color, t, o) => {
      const slots = column(3, 17, 82, 166, 138, 12);
      const shake =
        `<path d="M64 40q10 -2 18 2" fill="none" stroke="${color.text}" stroke-width="3.4" stroke-linecap="round"/>` +
        `<path d="M136 40q-10 -2 -18 2" fill="none" stroke="${color.text}" stroke-width="3.4" stroke-linecap="round"/>` +
        `<path d="M82 36q-6 6 0 12t6 6" fill="none" stroke="${color.text}" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M118 36q6 6 0 12t-6 6" fill="none" stroke="${color.text}" stroke-width="3.2" stroke-linecap="round"/>` +
        `<circle cx="100" cy="44" r="5" fill="${color.text}"/>`;
      return {
        w: 200,
        h: 600,
        back:
          rect(0, 0, 200, 600, color.paper) +
          slots.map((s) => rect(s.x - 4, s.y - 4, s.w + 8, s.h + 8, color.accent, ` rx="6"`)).join(""),
        slots,
        front:
          T(100, 30, t.title, 21, { f: G, w: 900, c: color.text, max: 172 }) +
          place(100, 60, 1, shake) +
          T(100, o.watermark ? 558 : 566, t.event, 11, { w: 700, c: color.text, max: 172 }) +
          T(100, o.watermark ? 572 : 581, `${t.place} \u00b7 ${t.date}`, 8.5, {
            w: 600,
            c: color.muted,
            max: 172,
          }) +
          (o.watermark ? smallLogo(100, 580, 16, color.muted) : ""),
      };
    },
  },
  duo: {
    id: "duo",
    name: "Sebelahan",
    story: "Buat foto berdua dari dua tempat yang beda.",
    count: 8,
    theme: "berdua",
    crew: "couple",
    sampleBackdrops: [C.red, C.blue],
    colors: DUO_COLORS,
    fields: [
      { id: "left", label: "Nama yang kiri", initial: "Kamu", max: 18 },
      { id: "right", label: "Nama yang kanan", initial: "Dia", max: 18 },
      { id: "bottom", label: "Tulisan bawah", initial: DATE_TOKEN, max: 60 },
    ],
    draw: duoFrame,
  },
};
export const FRAME_LIST: readonly Frame[] = (
  [
    "polos",
    "kalender",
    "film",
    "bunga",
    "struk",
    "perangko",
    "bukber",
    "karaoke",
    "lebaran",
    "grup",
    "spanduk",
    "wisuda",
    "kaleng",
    "ultah",
    "mudik",
    "konser",
    "koran",
    "rapor",
    "ktp",
    "pasfoto",
    "imlek",
    "hajatan",
    "halalbihalal",
    "merdeka",
  ] as const
).map((id) => FRAMES[id]);

export const findFrame = (id: string | null | undefined): Frame | null =>
  FRAME_LIST.find((f) => f.id === id) ?? null;
export const longDate = (d = new Date()) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(d);
export function initialTexts(frame: { fields: readonly Field[] }, date: string): Record<string, string> {
  return Object.fromEntries(
    frame.fields.map((field) => [
      field.id,
      field.initial.replace(DATE_TOKEN, date).replace(MONTH_TOKEN, calendarMonth(date)),
    ]),
  );
}

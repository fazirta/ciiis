import { C, T, aman, garis, type Huruf } from "./dasar";
import { KERUPUK } from "./orang";
import { PROP, balon, tepiPutih } from "./prop";

const g = (d: string, warna: string, tebal = 2.4) =>
  `<path d="${d}" fill="${warna}" stroke="${C.tinta}" stroke-width="${tebal}" stroke-linejoin="round" stroke-linecap="round"/>`;

const muka = (mata: string, mulut: string, warna: string = C.kuning) =>
  `<circle r="22" fill="${warna}" stroke="${C.tinta}" stroke-width="2.6"/><circle cx="-13" cy="6" r="3.8" fill="#F0777B" opacity=".6"/><circle cx="13" cy="6" r="3.8" fill="#F0777B" opacity=".6"/>${mata}${mulut}`;
const TITIK = `<circle cx="-7.5" cy="-3" r="2.7" fill="${C.tinta}"/><circle cx="7.5" cy="-3" r="2.7" fill="${C.tinta}"/>`;

export type KelompokStiker = "pakai" | "makan" | "benda" | "kata" | "muka";
export type JenisStiker = { id: string; nama: string; kelompok: KelompokStiker; gambar: string };

const s = (id: string, nama: string, kelompok: KelompokStiker, gambar: string, tepi = 2.2): JenisStiker => ({
  id,
  nama,
  kelompok,
  gambar: tepi ? tepiPutih(gambar, tepi) : gambar,
});

export const DAFTAR_STIKER: readonly JenisStiker[] = [
  s(
    "kacamata",
    "Kacamata hitam",
    "pakai",
    `${garis("M-7 -4Q0 -9 7 -4M-36 -7L-46 -11M36 -7L46 -11", 4)}<path d="M-38 -9H-6Q-6 11 -21 11T-38 -9ZM6 -9H38Q38 11 21 11T6 -9Z" fill="${C.tinta}"/>${garis("M-31 -4L-25 4M13 -4L19 4", 2.6, "#fff")}`,
  ),
  s(
    "kumis",
    "Kumis",
    "pakai",
    `<path d="M0 -4C-7 -13 -19 -10 -23 -1C-26 5 -32 5 -36 1C-33 13 -19 15 -9 9C-5 7 -2 4 0 1C2 4 5 7 9 9C19 15 33 13 36 1C32 5 26 5 23 -1C19 -10 7 -13 0 -4Z" fill="${C.tinta}"/>`,
  ),
  s(
    "mahkota",
    "Mahkota",
    "pakai",
    `${g("M-30 14L-36 -16L-16 -3L0 -26L16 -3L36 -16L30 14Z", C.kuning)}<circle cx="0" cy="5" r="4" fill="${C.merah}"/><circle cx="-16" cy="6" r="3" fill="${C.biru}"/><circle cx="16" cy="6" r="3" fill="${C.biru}"/><circle cx="-36" cy="-17" r="3.6" fill="${C.merah}"/><circle cx="0" cy="-27" r="3.6" fill="${C.merah}"/><circle cx="36" cy="-17" r="3.6" fill="${C.merah}"/>`,
  ),
  s(
    "kuping",
    "Kuping kucing",
    "pakai",
    `${garis("M-34 16A34 30 0 0 1 34 16", 5)}${g("M-37 -2L-33 -36L-8 -14Z", "#FF7EB6")}${g("M37 -2L33 -36L8 -14Z", "#FF7EB6")}<path d="M-30 -9L-28 -25L-16 -14ZM30 -9L28 -25L16 -14Z" fill="#fff" opacity=".7"/>`,
  ),
  s(
    "peci",
    "Peci",
    "pakai",
    `<path d="M-30 15L-26 -15Q0 -23 26 -15L30 15Q0 6 -30 15Z" fill="${C.tinta}"/>${garis("M-26 -14Q0 -7 26 -14", 1.8, "rgba(255,255,255,.35)")}`,
  ),
  s(
    "caping",
    "Caping",
    "pakai",
    `${g("M0 -26L48 13Q0 25 -48 13Z", "#E3C07A")}${garis("M0 -26L-26 18M0 -26V20M0 -26L26 18M-29 -2Q0 5 29 -2", 1.6, "#A9803C")}`,
  ),
  s("toga", "Toga", "pakai", `<g transform="scale(1.7)">${PROP.toga()}</g>`, 2.6),
  s("topipesta", "Topi pesta", "pakai", PROP.topiPesta()),
  s(
    "pipi",
    "Pipi merah",
    "pakai",
    `<ellipse cx="-26" cy="0" rx="11" ry="7.5" fill="#FF6B7D" opacity=".6"/><ellipse cx="26" cy="0" rx="11" ry="7.5" fill="#FF6B7D" opacity=".6"/>${garis("M-31 3L-28 -3M-25 3L-22 -3M21 3L24 -3M27 3L30 -3", 1.8, "#C7283D")}`,
    0,
  ),
  s(
    "airmata",
    "Air mata",
    "pakai",
    `<path d="M-20 -14C-30 2 -28 14 -20 14S-10 2 -20 -14ZM20 -14C10 2 12 14 20 14S30 2 20 -14Z" fill="#58B9FF" stroke="${C.tinta}" stroke-width="2.2"/>${garis("M-23 5Q-22 9 -19 9M17 5Q18 9 21 9", 2, "#fff")}`,
  ),

  s("es", "Es buah", "makan", PROP.es()),
  s("gorengan", "Gorengan", "makan", PROP.gorengan()),
  s("kerupuk", "Kerupuk", "makan", KERUPUK(0, 0, 22)),
  s("mi", "Mi rebus", "makan", PROP.mi()),
  s("nastar", "Nastar", "makan", PROP.nastar()),
  s("ketupat", "Ketupat", "makan", PROP.ketupat()),
  s("kopi", "Kopi", "makan", PROP.kopi()),
  s("kue", "Kue", "makan", PROP.kue()),
  s("eskrim", "Es krim", "makan", PROP.esKrim()),
  s(
    "semangka",
    "Semangka",
    "makan",
    `${g("M-32 -8A33 33 0 0 0 32 -8Z", C.hijau)}<path d="M-26 -8A27 27 0 0 0 26 -8Z" fill="#fff"/><path d="M-23 -8A24 24 0 0 0 23 -8Z" fill="#FF4F5E"/>${garis("M-11 -1v2M0 2v2M11 -1v2M-5 7v2M6 7v2", 2.8)}`,
  ),

  s("hati", "Hati", "benda", `<g transform="scale(3)">${PROP.hati("#FF5C77")}</g>`, 3),
  s("kilau", "Kilau", "benda", `<g transform="scale(2)">${PROP.kilau()}</g>`, 3),
  s("bunga", "Bunga", "benda", PROP.bunga()),
  s(
    "toa",
    "Toa",
    "benda",
    `${g("M-8 -11L30 -28V28L-8 11Z", C.merah)}${g("M-24 -11H-8V11H-24A8 8 0 0 1 -32 3V-3A8 8 0 0 1 -24 -11Z", "#fff")}${g("M-20 11H-10L-6 29H-15Z", "#48515A", 2.2)}${garis("M38 -13L48 -19M40 0H52M38 13L48 19", 3.4)}`,
  ),
  s("piala", "Piala", "benda", PROP.piala()),
  s("uang", "Uang", "benda", PROP.uang()),
  s("jam", "Jam", "benda", PROP.jam()),
  s("mik", "Mik", "benda", PROP.mik()),
  s("tiket", "Tiket", "benda", PROP.tiket()),
  s("kado", "Kado", "benda", PROP.kado()),
  s(
    "sandal",
    "Sandal",
    "benda",
    `<g transform="rotate(-16)"><rect x="-23" y="-27" width="20" height="50" rx="10" fill="${C.biru}" stroke="${C.tinta}" stroke-width="2.4"/>${garis("M-13 -14L-21 5M-13 -14L-5 5", 4, "#fff")}</g><g transform="rotate(13)"><rect x="4" y="-23" width="20" height="50" rx="10" fill="${C.biru}" stroke="${C.tinta}" stroke-width="2.4"/>${garis("M14 -10L6 9M14 -10L22 9", 4, "#fff")}</g>`,
  ),
  s("lalat", "Lalat", "benda", `<g transform="scale(1.3)">${PROP.lalat()}</g>`),
  s("awan", "Mendung", "benda", PROP.awan()),
  s("payung", "Payung", "benda", `<g transform="scale(.7)">${PROP.payung()}</g>`, 3),

  s("ciiis", "Ciiis!", "kata", PROP.ciiis(26), 0),
  s(
    "haha",
    "HAHA",
    "kata",
    T(0, 0, "HAHAHA", 24, { f: "Gabarito", w: 900, c: "#fff", tepi: C.tinta, tebalTepi: 5 }),
    0,
  ),
  s("sah", "SAH!", "kata", `<g transform="rotate(-12) scale(1.3)">${PROP.sah()}</g>`),
  s("toktok", "TOK TOK!", "kata", PROP.tok()),
  s(
    "gas",
    "Gas!",
    "kata",
    `<g transform="rotate(-7)"><rect x="-31" y="-19" width="62" height="38" rx="19" fill="${C.merah}" stroke="${C.tinta}" stroke-width="2.6"/>${T(0, 8.5, "GAS!", 25, { f: "Gabarito", w: 900, c: "#fff" })}</g>`,
  ),
  s("otw", "OTW", "kata", balon(0, 0, 74, "OTW (mandi)", -1, 11), 2),
  s(
    "lunas",
    "LUNAS",
    "kata",
    `<g transform="rotate(-10)"><rect x="-38" y="-17" width="76" height="34" rx="5" fill="#fff" stroke="${C.hijau}" stroke-width="4"/>${T(0, 8.5, "LUNAS", 23, { f: "Gabarito", w: 900, c: C.hijau })}</g>`,
  ),
  s(
    "pov",
    "Baru bangun",
    "kata",
    `<rect x="-47" y="-14" width="94" height="28" rx="4" fill="${C.kuning}" stroke="${C.tinta}" stroke-width="2.4"/>${T(0, 5, "baru bangun", 14, { f: "Spidol", w: 400 })}`,
  ),
  s("damai", "Damai", "kata", PROP.damai()),
  s("revisi", "Revisi", "kata", PROP.revisi()),

  s("senang", "Senang", "muka", muka(TITIK, garis("M-7.5 5q7.5 8 15 0", 3))),
  s(
    "ngakak",
    "Ngakak",
    "muka",
    muka(
      garis("M-12 -2q4 -5 8 0M4 -2q4 -5 8 0", 2.8),
      `<path d="M-10 4H10A10 10.5 0 0 1 -10 4Z" fill="#7C1420"/><path d="M-7 4H7V7H-7Z" fill="#fff"/>`,
    ),
  ),
  s(
    "melet",
    "Melet",
    "muka",
    muka(
      garis("M-12 -2q4 -5 8 0", 2.8) + `<circle cx="7.5" cy="-3" r="2.7" fill="${C.tinta}"/>`,
      `${garis("M-8 5q8 5 16 0", 3)}<path d="M0 7.5h7v5a3.5 3.5 0 0 1 -7 0Z" fill="#F0777B"/>`,
    ),
  ),
  s("datar", "Datar", "muka", muka(TITIK, garis("M-7 8H7", 3), "#8FD0FF")),
  s(
    "kaget",
    "Kaget",
    "muka",
    muka(
      `<circle cx="-7.5" cy="-4" r="5.4" fill="#fff" stroke="${C.tinta}" stroke-width="1.8"/><circle cx="7.5" cy="-4" r="5.4" fill="#fff" stroke="${C.tinta}" stroke-width="1.8"/><circle cx="-7.5" cy="-4" r="2" fill="${C.tinta}"/><circle cx="7.5" cy="-4" r="2" fill="${C.tinta}"/>`,
      `<ellipse cy="9" rx="4.6" ry="5.6" fill="#7C1420"/>`,
      "#FF9E5E",
    ),
  ),
  s(
    "manyun",
    "Manyun",
    "muka",
    muka(garis("M-12 -4H-4M4 -4H12", 2.8), garis("M-6 10Q0 4 6 10", 3), "#F2B8C6"),
  ),
];

export const KELOMPOK: readonly { id: KelompokStiker; nama: string }[] = [
  { id: "pakai", nama: "Aksesori" },
  { id: "makan", nama: "Makanan" },
  { id: "benda", nama: "Benda" },
  { id: "kata", nama: "Kata-kata" },
  { id: "muka", nama: "Ekspresi" },
];

const PETA = new Map(DAFTAR_STIKER.map((j) => [j.id, j.gambar]));

export type Stiker = {
  id: string;
  jenis: string;
  x: number;
  y: number;
  s: number;
  r: number;
  balik?: boolean;
  teks?: string;
  huruf?: Huruf;
  warna?: string;
  alas?: "tepi" | "pita" | "polos";
};

export const HURUF_STIKER: readonly { id: Huruf; nama: string; tebal: number }[] = [
  { id: "Gabarito", nama: "Tebal", tebal: 900 },
  { id: "Jakarta", nama: "Rapi", tebal: 700 },
  { id: "Spidol", nama: "Spidol", tebal: 400 },
  { id: "Ketik", nama: "Mesin tik", tebal: 400 },
  { id: "Mono", nama: "Struk", tebal: 700 },
];
export const WARNA_TEKS = [
  "#FFFFFF",
  C.tinta,
  C.merah,
  C.biru,
  C.kuning,
  "#FF7EB6",
  C.hijau,
  "#7B2FF2",
] as const;

const gelap = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 150;
};

export function gambarStiker(k: Stiker): string {
  if (k.teks === undefined) return PETA.get(k.jenis) ?? "";
  const huruf = k.huruf ?? "Gabarito";
  const tebal = HURUF_STIKER.find((h) => h.id === huruf)?.tebal ?? 700;
  const warna = k.warna ?? "#FFFFFF";
  const lawan = gelap(warna) ? "#FFFFFF" : C.tinta;
  const baris = k.teks.split("\n").slice(0, 4);
  const y0 = 8 - ((baris.length - 1) * 25) / 2;
  if (k.alas === "pita") {
    const lebar = Math.max(...baris.map((t) => aman(t).length)) * 13 + 18;
    return baris
      .map(
        (t, i) =>
          `<rect x="${-lebar / 2}" y="${y0 + i * 29 - 21}" width="${lebar}" height="29" rx="5" fill="${warna}"/>${T(0, y0 + i * 29, t, 21, { f: huruf, w: tebal, c: lawan, maks: lebar - 12 })}`,
      )
      .join("");
  }
  return baris
    .map((t, i) =>
      T(0, y0 + i * 25, t, 24, {
        f: huruf,
        w: tebal,
        c: warna,
        ...(k.alas === "polos" ? {} : { tepi: lawan, tebalTepi: 5 }),
      }),
    )
    .join("");
}

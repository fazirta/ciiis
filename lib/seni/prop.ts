import { C, T, b, di, garis } from "./dasar";
import { KERUPUK } from "./orang";

const isi = (d: string, warna: string, tebal = 2.4) =>
  `<path d="${d}" fill="${warna}" stroke="${C.tinta}" stroke-width="${tebal}" stroke-linejoin="round" stroke-linecap="round"/>`;
const bulat = (x: number, y: number, r: number, warna: string, tebal = 2.4) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${warna}"${tebal ? ` stroke="${C.tinta}" stroke-width="${tebal}"` : ""}/>`;
const kotak = (x: number, y: number, w: number, h: number, r: number, warna: string, tebal = 2.4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${warna}"${tebal ? ` stroke="${C.tinta}" stroke-width="${tebal}"` : ""}/>`;
const polos = (d: string, warna: string, lain = "") => `<path d="${d}" fill="${warna}"${lain}/>`;
export function tepiPutih(gambar: string, lebar = 2.2) {
  const luar = gambar.replace(/<(path|circle|ellipse|rect|text)\b([^>]*?)(\/?)>/g, (_, tag, attr, tutup) => {
    const kosong = /\sfill="none"/.test(attr);
    const tebal = Number(/stroke-width="([\d.]+)"/.exec(attr)?.[1] ?? 0);
    const bersih = attr.replace(
      /\s(fill|stroke|stroke-width|stroke-linejoin|stroke-linecap|stroke-dasharray|opacity|paint-order)="[^"]*"/g,
      "",
    );
    return `<${tag}${bersih} fill="${kosong ? "none" : "#fff"}" stroke="#fff" stroke-width="${b(tebal + lebar * 2)}" stroke-linejoin="round" stroke-linecap="round"${tutup}>`;
  });
  return `<g>${luar}</g>${gambar}`;
}

const HATI = "M0 7C-10 0 -8 -8 -3.5 -8C-1.5 -8 0 -6 0 -5C0 -6 1.5 -8 3.5 -8C8 -8 10 0 0 7Z";
const KILAU = "M0 -10Q1.6 -1.6 10 0Q1.6 1.6 0 10Q-1.6 1.6 -10 0Q-1.6 -1.6 0 -10Z";
const bintang = (n: number, luar: number, dalam: number) => {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? dalam : luar;
    const a = (Math.PI * i) / n - Math.PI / 2;
    d += `${i ? "L" : "M"}${b(Math.cos(a) * r)} ${b(Math.sin(a) * r)}`;
  }
  return `${d}Z`;
};

export const PROP = {
  lalat: () =>
    `<path d="M-46 20C-34 2 -30 26 -20 14C-10 2 -22 -8 -8 -2" fill="none" stroke="${C.tinta}" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="1 5"/>` +
    `<g transform="rotate(24)"><ellipse cx="-3" cy="-6" rx="3.4" ry="6.4" fill="#DCEBF7" stroke="${C.tinta}" stroke-width="1.3" transform="rotate(-32 -3 -6)"/><ellipse cx="3" cy="-6" rx="3.4" ry="6.4" fill="#DCEBF7" stroke="${C.tinta}" stroke-width="1.3" transform="rotate(32 3 -6)"/><ellipse rx="4.4" ry="6" fill="${C.tinta}"/><circle cx="-2.4" cy="5.6" r="2.4" fill="${C.merah}"/><circle cx="2.4" cy="5.6" r="2.4" fill="${C.merah}"/></g>`,
  ha: (warna: string = C.kuning, ukuran = 21) =>
    T(0, 0, "HA", ukuran, { f: "Gabarito", w: 900, c: warna, tepi: C.tinta, tebalTepi: 4.4 }),
  sah: () =>
    `<circle r="20" fill="#fff"/><circle r="18.4" fill="none" stroke="${C.merah}" stroke-width="2.6"/><circle r="14.6" fill="none" stroke="${C.merah}" stroke-width="1"/>` +
    `<rect x="-22" y="-7.4" width="44" height="14.8" rx="2" fill="#fff" stroke="${C.merah}" stroke-width="2.4"/>` +
    T(0, 4.4, "SAH!", 13, { f: "Gabarito", w: 900, c: C.merah }),
  konfeti: (W: number) =>
    [
      [0.06, 14, C.kuning, 20],
      [0.17, 7, "#fff", -30],
      [0.27, 18, C.merah, 60],
      [0.4, 6, C.kuning, 10],
      [0.55, 9, "#fff", 45],
      [0.68, 5, C.biru, -20],
      [0.8, 16, C.kuning, 70],
      [0.9, 8, "#fff", 15],
      [0.96, 24, C.merah, -40],
    ]
      .map(
        ([x, y, w, r]) =>
          `<rect x="-3" y="-1.7" width="6" height="3.4" rx=".8" fill="${w}" transform="translate(${b(W * (x as number))} ${y}) rotate(${r})"/>`,
      )
      .join(""),
  ukur: (W: number) =>
    [16, 38, 60, 82]
      .map((y, i) => {
        const p = i % 2 ? 8 : 15;
        const angka = i
          ? ""
          : T(19, y + 3, "180", 8, { w: 800, c: "#fff", a: "start" }) +
            T(W - 19, y + 3, "180", 8, { w: 800, c: "#fff", a: "end" });
        return `<path d="M0 ${y}H${p}M${b(W - p)} ${y}H${b(W)}" fill="none" stroke="#fff" stroke-width="2.6"/>${angka}`;
      })
      .join(""),

  jam: () =>
    `<circle r="17" fill="#fff" stroke="${C.tinta}" stroke-width="3.4"/>${[0, 90, 180, 270].map((a) => `<path d="M0 -13.5V-10.5" fill="none" stroke="${C.tinta}" stroke-width="2.2" transform="rotate(${a})"/>`).join("")}${garis("M0 0V-10.5", 2.6)}${garis("M0 0L7 4", 3.2, C.merah)}`,
  es: () =>
    `<path d="M-18 -42H18L13 0H-13Z" fill="#FF7F95"/><path d="M-18 -42H18L17 -32Q8 -28 0 -32T-17 -32Z" fill="#fff"/><g transform="rotate(-14)"><rect x="-3" y="-27" width="10" height="10" rx="2.5" fill="#fff" opacity=".85"/></g>${bulat(8, -13, 5, "#8CD17D", 0)}${bulat(-6, -9, 4.6, C.kuning, 0)}${bulat(-7, -24, 3.8, C.merah, 0)}${garis("M7 -40L13 -58H21", 4.2, C.biru)}<path d="M-18 -42H18L13 0H-13Z" fill="none" stroke="${C.tinta}" stroke-width="2.8" stroke-linejoin="round"/><path d="M-25 -43A12.5 12.5 0 0 1 -3 -49Z" fill="${C.merah}" stroke="${C.hijau}" stroke-width="3" stroke-linejoin="round"/>`,
  piring: () =>
    [0, 1, 2, 3, 4, 5]
      .map(
        (i) =>
          `<g transform="translate(${[0, 2.5, -2, 1.5, -1, 3][i]} ${-i * 6.2})"><path d="M-22 -3Q-20 5 0 5T22 -3Z" fill="#fff" stroke="${C.tinta}" stroke-width="2.2" stroke-linejoin="round"/>${garis("M-15 .6Q0 4 15 .6", 1.8, C.biru)}</g>`,
      )
      .join("") +
    garis("M-6 -37L20 -45", 3, "#8B98A5") +
    `<ellipse cx="-9" cy="-36" rx="6.5" ry="3.8" fill="#8B98A5"/>`,
  struk: (h = 88) =>
    `<path d="M-15 -8V${h}l3.75 -4l3.75 4l3.75 -4l3.75 4l3.75 -4l3.75 4l3.75 -4l3.75 4V-8Z" fill="#fff" stroke="${C.tinta}" stroke-width="1.8" stroke-linejoin="round"/>${Array.from({ length: Math.floor((h - 34) / 7) }, (_, i) => garis(`M-10 ${4 + i * 7}H${[4, 1, 6, 2, 5][i % 5]}M8 ${4 + i * 7}H10`, 1.7, "#8B98A5")).join("")}${T(0, h - 17, "TOTAL", 8.5, { f: "Gabarito", w: 800, c: C.merah })}${T(0, h - 8.5, "Rp847.000", 5.2, { w: 800 })}`,
  revisi: () =>
    [
      [-9, 5],
      [7, 1],
      [-4, -3],
    ]
      .map(
        ([r, y]) =>
          `<rect x="-24" y="${y - 30}" width="48" height="34" fill="#fff" stroke="${C.tinta}" stroke-width="2" transform="rotate(${r})"/>`,
      )
      .join("") +
    `<g transform="rotate(-4)">${garis("M-17 -26H6M-17 -20H12M-17 -14H3M-17 -8H10", 1.8, "#A9B4BE")}${garis("M-15 -27L9 -13M8 -27L-13 -12", 2.6, C.merah)}</g><g transform="rotate(-10)">${T(1, -3, "REVISI", 11, { f: "Gabarito", w: 800, c: C.merah })}</g>`,
  toga: () =>
    `<path d="M-10 1V9Q0 14 10 9V1Z" fill="#3A3A40"/><path d="M0 -8L22 0L0 8L-22 0Z" fill="#222226" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>${garis("M0 0L15 4V13", 1.9, C.kuning)}<circle cx="15" cy="14" r="2.6" fill="${C.kuning}"/>`,
  bunga: () =>
    `${isi("M-17 -14L0 30L17 -14Z", "#fff", 2.2)}${polos("M-4 14H4L7 26L0 21L-7 26Z", C.merah)}${(
      [
        [-13, -18, C.merah],
        [13, -18, C.kuning],
        [0, -26, "#F2B8C6"],
        [-6, -14, C.kuning],
        [7, -13, C.merah],
      ] as const
    )
      .map(
        ([x, y, w]) =>
          `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<circle cy="-5" r="4.2" fill="${w}" transform="rotate(${a})"/>`).join("")}<circle r="3" fill="#fff"/></g>`,
      )
      .join("")}`,
  menu: () =>
    isi(
      "M0 -30C-12 -38 -34 -38 -46 -33V4C-34 -1 -12 -1 0 7C12 -1 34 -1 46 4V-33C34 -38 12 -38 0 -30Z",
      "#fff",
    ) +
    garis("M0 -30V7", 2.2) +
    T(-23, -21, "MENU", 10, { f: "Gabarito", w: 900, c: C.merah }) +
    garis("M-37 -13H-9M-37 -7H-14M9 -25H37M9 -18H32M9 -11H36M9 -4H28", 2, "#A9B4BE"),
  harga: (barang: string, angka: string) =>
    garis("M0 -30V4", 2) +
    isi("M-12 6L0 -2L12 6H25V38H-25V6Z", C.kuning) +
    bulat(0, 5, 2.2, "#fff", 1.6) +
    T(0, 19, barang, 8, { w: 700 }) +
    T(0, 32.5, angka, 14, { f: "Gabarito", w: 900, c: C.merahTua }),
  dompet: () =>
    isi("M-22 -16L14 -24L18 -12Z", "#C48A5C") +
    kotak(-26, -14, 52, 30, 5, "#9A6238") +
    garis("M-20 -8H20", 1.6, "#6B4022") +
    kotak(12, -3, 16, 9, 4, "#C48A5C", 2) +
    bulat(17, 1.5, 1.8, C.kuning, 0) +
    `<g transform="translate(-8 -30) rotate(-12)"><path d="M0 0C-12 -12 -15 2 -2 3C-10 8 -4 12 0 4C4 12 10 8 2 3C15 2 12 -12 0 0Z" fill="#D9CDBB" stroke="${C.tinta}" stroke-width="1.6" stroke-linejoin="round"/></g>` +
    `<path d="M-24 -26q4 -5 8 -1M4 -40q-2 5 -6 4" fill="none" stroke="${C.tinta}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="1 4"/>`,
  receh: () =>
    (
      [
        [-20, 0, "#D8DEE4"],
        [-6, 3, C.kuning],
        [9, -1, "#D8DEE4"],
        [22, 3, C.kuning],
      ] as const
    )
      .map(
        ([x, y, w]) =>
          bulat(x, y, 7, w, 2) +
          `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="${C.tinta}" stroke-width="1" opacity=".5"/>`,
      )
      .join(""),
  kabur: () =>
    [
      [0, 0, 13],
      [-16, 5, 10],
      [14, 6, 9],
      [-4, -13, 8],
      [-27, 9, 6],
    ]
      .map(([x, y, r]) => bulat(x, y, r, "#fff", 2.2))
      .join("") +
    [
      [0, 0, 11.8],
      [-16, 5, 8.8],
      [14, 6, 7.8],
      [-4, -13, 6.8],
    ]
      .map(([x, y, r]) => bulat(x, y, r, "#fff", 0))
      .join("") +
    garis("M-40 -8H-26M-44 2H-32M-38 -18H-24", 2.6, C.tinta) +
    `<g transform="translate(20 -26) rotate(38)"><rect x="-6.5" y="-14" width="13" height="28" rx="6.5" fill="${C.biru}" stroke="${C.tinta}" stroke-width="2.2"/>${garis("M0 -7L-5 4M0 -7L5 4", 2.6, "#fff")}</g>`,
  amplop: () =>
    `<g transform="translate(0 -30) rotate(-7)"><rect x="-13" y="-20" width="26" height="40" rx="2" fill="#F28B95" stroke="${C.tinta}" stroke-width="2"/>${T(0, -8, "100", 9, { f: "Gabarito", w: 900 })}</g>` +
    kotak(-19, -32, 38, 46, 3, C.hijau) +
    isi("M-19 -30L0 -14L19 -30", "#2FA872", 2.2) +
    T(0, 5, "THR", 15, { f: "Gabarito", w: 900, c: "#FFF3C9" }),
  nastar: () =>
    kotak(-21, -48, 42, 48, 8, "#EAF6FB") +
    (
      [
        [-11, -8],
        [1, -8],
        [12, -9],
        [-6, -18],
        [6, -18],
        [-12, -27],
        [0, -28],
        [12, -27],
      ] as const
    )
      .map(
        ([x, y]) =>
          bulat(x, y, 6.4, "#F4B73F", 1.6) + `<circle cx="${x}" cy="${y - 1}" r="1.4" fill="#7A4A1E"/>`,
      )
      .join("") +
    kotak(-23, -57, 46, 11, 3, C.merah) +
    kotak(-13, -40, 0, 0, 0, "none", 0) +
    garis("M-15 -40V-14", 2.6, "rgba(255,255,255,.9)"),
  ketupat: (terang: string = "#D9E27A", gelap: string = "#7CB342") =>
    garis("M0 -29V-46", 2.4, gelap) +
    garis("M-6 26L-11 42M0 28V46M6 26L11 42", 2.4, gelap) +
    `<g transform="rotate(45)"><rect x="-20" y="-20" width="40" height="40" fill="${terang}" stroke="${C.tinta}" stroke-width="2.2"/>${[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => ((r + c) % 2 ? `<rect x="${-20 + c * 10}" y="${-20 + r * 10}" width="10" height="10" fill="${gelap}"/>` : "")).join("")).join("")}</g>`,
  gorengan: () =>
    `<ellipse cx="0" cy="0" rx="38" ry="9" fill="#fff" stroke="${C.tinta}" stroke-width="2.4"/><ellipse cx="0" cy="-1" rx="27" ry="5" fill="none" stroke="${C.biru}" stroke-width="1.8"/>` +
    isi("M-15 -4C-22 -10 -16 -20 -7 -18C-4 -26 9 -25 10 -18C20 -19 21 -7 13 -4C6 0 -8 0 -15 -4Z", "#E9A23B") +
    garis("M-8 -11l3 3M2 -14l2 4M9 -10l-3 3", 2, C.hijau) +
    garis("M20 -6C24 -10 29 -10 31 -14", 4.4, C.merah) +
    garis("M31 -14l3 -3", 2.2, C.hijau),
  awan: () =>
    isi("M-24 8A11 11 0 0 1 -22 -13A15 15 0 0 1 6 -19A12 12 0 0 1 25 -9A9 9 0 0 1 23 8Z", "#C9D3DC") +
    garis("M-15 16l-3 9M-3 18l-3 9M9 16l-3 9M19 18l-3 9", 3, C.biru),
  hati: (warna: string = C.merah) => `<path d="${HATI}" fill="${warna}"/>`,
  tiket: () =>
    isi("M-34 -17H34V-6A6 6 0 0 0 34 6V17H-34V6A6 6 0 0 0 -34 -6Z", "#7B2FF2") +
    `<path d="M16 -13V13" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray="3 3"/>` +
    T(-9, -3, "ANTRE DARI", 7, { w: 700, c: "#DCC8FF" }) +
    T(-9, 9, "SUBUH", 13, { f: "Gabarito", w: 900, c: "#FFE94A" }) +
    `<g transform="translate(25 0) rotate(90)">${T(0, 3, "001", 8, { f: "Mono", w: 700, c: "#fff" })}</g>`,
  lampu: (warna = "#45D6C5") =>
    `<circle cy="-34" r="24" fill="${warna}" opacity=".35"/>` +
    kotak(-5, -20, 10, 34, 4, "#fff") +
    kotak(-8, -23, 16, 7, 3, C.tinta, 0) +
    bulat(0, -36, 15, warna) +
    `<path d="${KILAU}" transform="translate(0 -36) scale(.95)" fill="#fff"/>`,
  nada: () =>
    `<ellipse cx="-9" cy="10" rx="5.4" ry="4.2" fill="${C.tinta}" transform="rotate(-18 -9 10)"/><ellipse cx="9" cy="6" rx="5.4" ry="4.2" fill="${C.tinta}" transform="rotate(-18 9 6)"/>` +
    garis("M-4.2 9V-12L14 -16V5", 2.8) +
    garis("M-4.2 -9L14 -13", 5),
  mik: () =>
    `<g transform="rotate(28)">${isi("M-6 0H6L4 40H-4Z", "#48515A")}${bulat(0, -8, 12, "#D8DEE4")}${garis("M-10 -13L4 2M-7 -17L9 -1M1 -20L12 -9", 1.4, "#7A8794")}${kotak(-8, 0, 16, 6, 2, C.kuning, 2)}</g>`,
  topiPesta: (warna: string = C.merah, pita = "#fff") =>
    isi("M-14 0L0 -36L14 0Q0 6 -14 0Z", warna) +
    garis("M-9 -10L9 -4M-5 -20L7 -15", 3, pita) +
    bulat(0, -38, 5, C.kuning, 2),
  kue: () =>
    kotak(-27, -20, 54, 20, 4, "#F2B8C6") +
    isi(
      "M-27 -14V-17A3 3 0 0 1 -24 -20H24A3 3 0 0 1 27 -17V-14Q22 -7 18 -14Q13 -6 9 -14Q4 -7 0 -14Q-5 -6 -9 -14Q-14 -7 -18 -14Q-23 -7 -27 -14Z",
      "#fff",
      2,
    ) +
    [-15, 0, 15]
      .map(
        (x, i) =>
          kotak(x - 2.2, -34, 4.4, 14, 1, [C.biru, C.merah, C.kuning][i], 1.8) +
          isi(`M${x} -47Q${x + 6} -39 ${x} -36Q${x - 6} -39 ${x} -47Z`, C.kuning, 1.8),
      )
      .join("") +
    `<ellipse cx="0" cy="1" rx="36" ry="4.6" fill="#fff" stroke="${C.tinta}" stroke-width="2.4"/>`,
  krim: () =>
    isi(
      "M-30 -30H34C30 -14 22 -20 18 -10C16 0 10 2 9 -6C6 -14 0 -8 -2 2C-4 12 -12 10 -11 0C-12 -10 -18 -6 -19 4C-21 12 -28 8 -27 -4Z",
      "#fff",
      2.2,
    ) +
    bulat(10, -20, 4.4, C.merah, 1.6) +
    [
      [-14, -20, C.biru],
      [-2, -17, C.kuning],
      [22, -23, C.hijau],
      [-22, -14, C.merah],
    ]
      .map(
        ([x, y, w]) =>
          `<rect x="${x}" y="${y}" width="5" height="2" rx="1" fill="${w}" transform="rotate(30 ${x} ${y})"/>`,
      )
      .join(""),
  kado: () =>
    kotak(-22, -30, 44, 30, 3, C.biru) +
    kotak(-25, -39, 50, 11, 3, C.biru) +
    kotak(-5, -39, 10, 39, 0, C.kuning, 2) +
    isi(
      "M0 -39C-20 -44 -19 -58 -9 -56C-3 -54 0 -46 0 -39C0 -46 3 -54 9 -56C19 -58 20 -44 0 -39Z",
      C.kuning,
      2.2,
    ),
  kopi: () =>
    garis("M-7 -40q-5 -5 0 -10t0 -9M6 -40q-5 -5 0 -10t0 -9", 3, "#fff") +
    garis("M16 -26C30 -28 30 -8 14 -9", 4.6) +
    garis("M16 -26C30 -28 30 -8 14 -9", 1.6, "#fff") +
    isi("M-18 -34H18L15 0H-15Z", "#fff") +
    isi("M-18 -34H18L17.500 -28H-17.5Z", "#5A3418", 2) +
    T(0, -10, "SENIN", 9.5, { f: "Gabarito", w: 900, c: C.merah }),
  rapat: () =>
    kotak(-45, -14, 90, 28, 14, C.tinta, 0) +
    bulat(-27, 0, 9.5, "#fff", 0) +
    kotak(-29.6, -6, 5.2, 8, 2.6, C.tinta, 0) +
    garis("M-32 5L-21 -6", 2.2, C.merah) +
    bulat(0, 0, 9.5, "#fff", 0) +
    kotak(-6, -3.5, 8, 7, 1.6, C.tinta, 0) +
    polos("M3 0L6.500 -3V3Z", C.tinta) +
    kotak(15, -9.5, 26, 19, 9.5, C.merah, 0) +
    garis("M22 2q6 -5 12 0", 3.6, "#fff"),
  uang: () =>
    isi("M-23 -11Q-11 -16 0 -11T23 -11V11Q11 16 0 11T-23 11Z", "#F28B95", 2) +
    `<circle r="6.4" fill="#fff" opacity=".7"/>` +
    T(0, 3.2, "100rb", 8.5, { f: "Gabarito", w: 900 }) +
    garis("M-18 -7v3M18 5v3", 2, C.merahTua),
  kalender: () =>
    kotak(-20, -22, 40, 44, 3, "#fff") +
    isi("M-20 -19A3 3 0 0 1 -17 -22H17A3 3 0 0 1 20 -19V-9H-20Z", C.merah, 2.2) +
    T(0, -12, "TANGGAL", 7, { w: 800, c: "#fff" }) +
    T(0, 13, "31", 24, { f: "Gabarito", w: 900 }) +
    garis("M-10 -26V-18M10 -26V-18", 3),
  mi: () =>
    garis("M-12 -34q-5 -5 0 -10t0 -9M8 -34q-5 -5 0 -10t0 -9", 3, "#fff") +
    garis("M18 -46L2 -14M25 -43L8 -13", 3, "#A5673A") +
    isi("M-29 -18Q-20 -30 -8 -24Q4 -33 14 -24Q24 -28 29 -18Z", "#FFD86B", 2) +
    garis("M-20 -20q5 -5 9 0M-6 -21q5 -6 10 0M9 -20q5 -5 9 0", 2, "#E0A22B") +
    `<ellipse cx="-10" cy="-20" rx="8" ry="5" fill="#fff" stroke="${C.tinta}" stroke-width="1.6"/><circle cx="-10" cy="-20.5" r="2.8" fill="#FF9E2C"/>` +
    isi("M-32 -18H32C31 -4 20 2 0 2S-31 -4 -32 -18Z", "#fff") +
    garis("M-27 -10Q0 -2 27 -10", 2.2, C.merah),
  tok: () =>
    isi(bintang(11, 27, 19), "#fff", 2.2) +
    `<g transform="rotate(-8)">${T(0, -3, "TOK", 13, { f: "Gabarito", w: 900, c: C.merah })}${T(0, 10, "TOK!", 13, { f: "Gabarito", w: 900, c: C.merah })}</g>`,
  paket: () =>
    isi("M-28 -26L-18 -38H18L28 -26Z", "#E0B27A") +
    kotak(-28, -26, 56, 27, 2, "#CF9A5B") +
    kotak(-5, -38, 10, 20, 0, "#F0DFC2", 1.6) +
    kotak(-23, -16, 31, 12, 1.5, "#fff", 1.6) +
    T(-7.5, -7.6, "dari Ibu", 6.4, { w: 800 }),
  lamaran: () =>
    kotak(-33, -36, 66, 42, 2, "#C8975B") +
    isi("M-33 -36L0 -16L33 -36", "#D9AC74", 2.2) +
    T(0, -5, "LAMARAN KERJA", 6.8, { w: 800 }) +
    garis("M22 -42V-26a4 4 0 0 1 -8 0V-38a2.600 2.6 0 0 1 5.2 0V-28", 1.9, "#5F6B76"),
  notif: (judul: string, pesan: string) =>
    kotak(-50, -13, 100, 26, 8, "#fff", 2) +
    kotak(-45, -8.5, 17, 17, 4.5, "#25C15E", 0) +
    isi("M-41 -4H-32V3H-36L-39 6V3H-41Z", "#fff", 0) +
    T(-24, -1.6, judul, 7.6, { a: "start", w: 800, maks: 70 }) +
    T(-24, 7.4, pesan, 6.8, { a: "start", w: 500, c: "#48515A", maks: 70 }),
  kilau: (warna: string = C.kuning) =>
    `<path d="${KILAU}" fill="${warna}" stroke="${C.tinta}" stroke-width="1.8" stroke-linejoin="round"/>`,
  kilat: () => isi(bintang(12, 22, 13), "#fff", 2.2) + isi(bintang(12, 13, 8), C.kuning, 0),
  panah: () => isi("M-22 -6H2V-14L20 0L2 14V6H-22Z", C.kuning),
  piala: (tulisan = "1") =>
    garis("M-15 -44C-32 -46 -30 -24 -12 -24M15 -44C32 -46 30 -24 12 -24", 4.6) +
    garis("M-15 -44C-32 -46 -30 -24 -12 -24M15 -44C32 -46 30 -24 12 -24", 1.4, C.kuning) +
    isi("M-16 -50H16C16 -28 10 -18 3 -17V-9H-3V-17C-10 -18 -16 -28 -16 -50Z", C.kuning) +
    kotak(-13, -10, 26, 10, 2, C.tinta, 0) +
    T(0, -31, tulisan, 14, { f: "Gabarito", w: 900 }),
  ciiis: (ukuran = 25) =>
    T(0, 0, "CIIIS!", ukuran, { f: "Gabarito", w: 900, c: C.kuning, tepi: C.tinta, tebalTepi: 5 }),
  jarak: (W: number) => {
    const p = Math.min(W * 0.34, 62);
    const pin = (x: number) =>
      `<g transform="translate(${b(x)} 30)">${isi("M0 0C-9 -10 -9 -21 0 -21S9 -10 0 0Z", C.kuning, 2)}${bulat(0, -13, 3, "#fff", 0)}</g>`;
    return `<path d="M${b(-p)} 28Q0 -8 ${b(p)} 28" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 7"/>${tepiPutih(pin(-p) + pin(p), 1)}`;
  },
  hatiBesar: () =>
    `<path d="${HATI}" transform="scale(3.4)" fill="#FF5C77"/><path d="M-15 -14q-6 2 -6 9" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".8"/>`,
  percik: () =>
    [0, 45, 90, 135, 180, 225, 270, 315]
      .map(
        (a, i) =>
          `<path d="M0 ${i % 2 ? -17 : -20}V${i % 2 ? -26 : -33}" fill="none" stroke="${C.kuning}" stroke-width="5" stroke-linecap="round" transform="rotate(${a})"/>`,
      )
      .join("") + isi(bintang(8, 14, 8), "#fff", 2.2),
  kerupuk: () => garis("M0 -90V-16", 2, "#fff") + KERUPUK(0, 0, 18),
  hujan: (W: number) =>
    Array.from({ length: 12 }, (_, i) =>
      garis(`M${b(-W / 2 + (((i * 37) % 97) / 97) * W)} ${40 + ((i * 29) % 60)}l-3 9`, 2.6, "#9AD4FF"),
    ).join("") +
    di(
      0,
      22,
      1.25,
      isi(
        "M-34 8A11 11 0 0 1 -32 -13A15 15 0 0 1 -6 -19A17 17 0 0 1 20 -16A13 13 0 0 1 33 -7A8 8 0 0 1 33 8Z",
        "#C9D3DC",
      ),
    ),
  payung: () =>
    garis("M0 -28V62q0 9 8 9t8 -8", 4.6, C.tinta) +
    isi(
      "M-68 -4C-66 -36 -34 -54 0 -54S66 -36 68 -4Q56 -14 45.5 -4Q34 -14 22.5 -4Q11 -14 0 -4Q-11 -14 -22.5 -4Q-34 -14 -45.5 -4Q-56 -14 -68 -4Z",
      C.kuning,
    ) +
    garis("M0 -54V-5M-22.5 -4Q-22 -38 0 -54M22.500 -4Q22 -38 0 -54", 1.8) +
    garis("M0 -54V-60", 3.6),
  esKrim: () =>
    isi("M-13 -24L0 20L13 -24Z", "#E9A23B") +
    garis("M-8 -12L6 -2M8 -12L-5 0", 1.5, "#A5673A") +
    bulat(-8, -32, 11, "#F2B8C6") +
    bulat(8, -32, 11, "#fff") +
    bulat(0, -45, 11, "#7A4A2B") +
    bulat(0, -57, 3.8, C.merah, 2),
  bulan: (W: number) =>
    isi("M10 -20A20 20 0 1 0 14 14A16 16 0 0 1 10 -20Z", "#FFE08A", 2.2) +
    [
      [-0.38, 4],
      [-0.24, -12],
      [0.22, -14],
      [0.36, 6],
      [0.3, 26],
      [-0.32, 28],
    ]
      .map(([x, y]) => `<path d="${KILAU}" transform="translate(${b(W * x)} ${y}) scale(.5)" fill="#fff"/>`)
      .join(""),
  kaleng: (W: number) => {
    const p = Math.min(W * 0.3, 54);
    const k = (x: number, r: number, w: string) =>
      `<g transform="translate(${b(x)} 0) rotate(${r})">${kotak(-9, -13, 18, 26, 2, w)}${garis("M-9 -7H9M-9 7H9", 1.6)}</g>`;
    return (
      garis(`M${b(-p + 8)} 0Q0 16 ${b(p - 8)} 0`, 2.2, "#fff") + k(-p, -84, "#D8DEE4") + k(p, 84, "#D8DEE4")
    );
  },
  gelas: () => {
    const g = `${isi("M-12 -26H12L9 14H-9Z", "#FFF4DA", 2.4)}${polos("M-10.5 -14H10.500L8.600 12H-8.6Z", "#B5622E")}${kotak(-6, -10, 7, 7, 1.5, "rgba(255,255,255,.75)", 0)}`;
    return `<g transform="translate(-15 6) rotate(16)">${g}</g><g transform="translate(15 6) rotate(-16) scale(-1 1)">${g}</g>${garis("M0 -34V-44M-10 -31L-16 -40M10 -31L16 -40", 3.4, C.kuning)}`;
  },
  psst: () =>
    isi(
      "M-30 -14H30A6 6 0 0 1 36 -8V8A6 6 0 0 1 30 14H-18L-30 24L-28 14H-30A6 6 0 0 1 -36 8V-8A6 6 0 0 1 -30 -14Z",
      "#fff",
      2.2,
    ) + T(0, 4.5, "psst, tau nggak?", 7.2, { w: 800 }),
  hahaha: (W: number) =>
    [
      [-0.36, 30, -12, C.kuning],
      [-0.12, 21, 6, "#fff"],
      [0.12, 23, -5, C.kuning],
      [0.36, 31, 12, "#fff"],
    ]
      .map(
        ([x, y, r, w]) =>
          `<g transform="translate(${b(W * (x as number))} ${y}) rotate(${r})">${T(0, 0, "HA", 20, { f: "Gabarito", w: 900, c: w as string, tepi: C.tinta, tebalTepi: 4.4 })}</g>`,
      )
      .join(""),
  petir: () =>
    isi("M7 -58L-15 6H-2L-9 56L17 -12H3Z", C.kuning) +
    `<circle r="15" fill="#fff" stroke="${C.tinta}" stroke-width="2.4"/>` +
    T(0, 5, "VS", 14, { f: "Gabarito", w: 900 }),
  retak: () =>
    isi(
      "M-4 -64L4 -64L9 -44L-2 -30L10 -12L-1 2L9 20L-3 36L4 60H-4L-12 38L0 22L-10 4L1 -12L-11 -30L0 -46Z",
      C.tinta,
      0,
    ) + garis("M-14 -20L-24 -26M15 -16L26 -22M-16 14L-28 18M14 18L25 25", 3, "#fff"),
  damai: () =>
    `<g transform="rotate(-6)">${kotak(-33, -14, 66, 28, 5, "#fff")}${T(0, 7, "DAMAI", 18, { f: "Gabarito", w: 900, c: C.hijau })}</g>`,
};
export const balon = (x: number, y: number, w: number, tulisan: string, arah: 1 | -1 = 1, u = 8.5) =>
  `<g transform="translate(${b(x)} ${y})"><path d="M${-w / 2 + 6} -9H${w / 2 - 6}A6 6 0 0 1 ${w / 2} -3V3A6 6 0 0 1 ${w / 2 - 6} 9H${arah * (w / 2 - 12) + 4}L${arah * (w / 2 - 6)} 17L${arah * (w / 2 - 12) - 4} 9H${-w / 2 + 6}A6 6 0 0 1 ${-w / 2} 3V-3A6 6 0 0 1 ${-w / 2 + 6} -9Z" fill="#fff" stroke="${C.tinta}" stroke-width="1.8" stroke-linejoin="round"/>${T(0, 3, tulisan, u, { f: "Gabarito", w: 800, maks: w - 8 })}</g>`;

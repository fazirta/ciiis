import { C, K, garis } from "./dasar";

export type Gaya =
  | "pendek"
  | "poni"
  | "panjang"
  | "kuncir"
  | "cepol"
  | "keriting"
  | "hijab"
  | "peci"
  | "toga"
  | "topi"
  | "bando";
export type Tangan = (baju: string, kulit: string) => string;
export type NamaTangan = "peace" | "peaceKiri" | "angkat" | "hati" | "dagu";
export type Tokoh = {
  gaya: Gaya;
  kulit?: string;
  baju?: string;
  aks?: string;
  rambut?: string;
  kacamata?: boolean;
  motif?: "garis" | "kemeja";
  kecil?: boolean;
};

const RAMBUT = "#2B1A15";

const MUKA = {
  mata: `<circle cx="-8.5" cy="-32" r="2.7"/><circle cx="8.5" cy="-32" r="2.7"/>`,
  merem: garis("M-12.5 -31.5q4 -4.5 8 0M4.5 -31.5q4 -4.5 8 0", 2.7),
  datar: `<circle cx="-8.5" cy="-32" r="2.7"/><circle cx="8.5" cy="-32" r="2.7"/>`,
  lemes:
    garis("M-12.7 -32.5H-4.3M4.3 -32.5H12.7", 2.6) +
    `<path d="M-11 -32.5a2.7 2.7 0 0 0 5 0zM6 -32.5a2.7 2.7 0 0 0 5 0z"/>`,
  binar: `<circle cx="-8.5" cy="-32" r="4.6"/><circle cx="8.5" cy="-32" r="4.6"/><g fill="#fff"><circle cx="-7" cy="-33.6" r="1.6"/><circle cx="10" cy="-33.6" r="1.6"/></g>`,
  melotot: `<g fill="#fff" stroke="${C.tinta}" stroke-width="1.5"><circle cx="-8.5" cy="-32.5" r="5"/><circle cx="8.5" cy="-32.5" r="5"/></g><circle cx="-8.5" cy="-32.5" r="1.9"/><circle cx="8.5" cy="-32.5" r="1.9"/>`,
  kedip: garis("M-12.5 -31.5q4 -4.5 8 0", 2.7) + `<circle cx="8.5" cy="-32" r="2.7"/>`,
};
const MULUT = {
  senyum: garis("M-6.5 -23.5q6.5 7 13 0", 2.9),
  ketawa: `<path d="M-9 -25.5H9A9 9.5 0 0 1 -9 -25.5Z" fill="#7C1420"/><path d="M-6.5 -25.5H6.5V-23H-6.5Z" fill="#fff"/><path d="M-4.5 -18.3Q0 -22 4.5 -18.3Q0 -15 -4.5 -18.3Z" fill="#F0777B"/>`,
  melet:
    garis("M-7 -24.5q7 5 14 0", 2.9) + `<path d="M0 -22.3h6.4v4.2a3.2 3.2 0 0 1 -6.4 0Z" fill="#F0777B"/>`,
  kaget: `<ellipse cx="0" cy="-21.5" rx="4.2" ry="5.2" fill="#7C1420"/>`,
  lurus: garis("M-5.5 -21H5.5", 2.9),
  miring: garis("M-6 -20.5Q0 -23.5 6 -22", 2.9),
  ngiler: `<path d="M-7.5 -25H7.5A7.5 8 0 0 1 -7.5 -25Z" fill="#7C1420"/><path d="M4 -22.5q5.5 6.5 1.5 9q-4 0 -1.5 -9z" fill="#8FD0FF"/>`,
  gigit:
    `<rect x="-7" y="-24.5" width="14" height="6.5" rx="2" fill="#fff" stroke="${C.tinta}" stroke-width="2"/>` +
    garis("M-2.3 -24V-18.5M2.3 -24V-18.5", 1.2),
  manyun: garis("M-2.5 -25q4.5 1.5 0 3.3q4.5 1.5 0 3.3", 2.5),
};
const EKSPRESI = {
  senyum: ["mata", "senyum"],
  ketawa: ["merem", "ketawa"],
  ngakak: ["mata", "ketawa"],
  kedip: ["kedip", "senyum"],
  melet: ["kedip", "melet"],
  kaget: ["mata", "kaget"],
  manyun: ["merem", "manyun"],
  adem: ["merem", "senyum"],
  datar: ["datar", "lurus"],
  tahan: ["melotot", "manyun"],
  lemes: ["lemes", "miring"],
  ngiler: ["binar", "ngiler"],
  syok: ["melotot", "kaget"],
  meringis: ["datar", "gigit"],
  haru: ["binar", "senyum"],
} as const satisfies Record<string, readonly [keyof typeof MUKA, keyof typeof MULUT]>;
export type Muka = keyof typeof EKSPRESI;
function rambut(g: Gaya, w: string, aks: string): [belakang: string, depan: string] {
  const cap = `<path d="M-24.5 -29A24.5 24.5 0 0 1 24.5 -29Q21 -40 9 -41Q-8 -42 -24.5 -29Z" fill="${w}"/>`;
  const poni = `<path d="M-24.5 -30A24.5 24.5 0 0 1 24.5 -30Q22 -37.5 17 -38.5Q0 -36 -17 -38.5Q-22 -37.5 -24.5 -30Z" fill="${w}"/>`;
  switch (g) {
    case "pendek":
      return ["", cap];
    case "poni":
      return [
        `<path d="M-28 -30A28 28 0 0 1 28 -30V-14A8 8 0 0 1 20 -6H-20A8 8 0 0 1 -28 -14Z" fill="${w}"/>`,
        poni,
      ];
    case "panjang":
      return [
        `<path d="M-28 -30A28 28 0 0 1 28 -30L31 18Q0 30 -31 18Z" fill="${w}"/>`,
        `<path d="M-24.5 -28A24.5 24.5 0 0 1 24.5 -28Q18 -42 2 -45Q-14 -42 -24.5 -28Z" fill="${w}"/>`,
      ];
    case "kuncir":
      return [
        `<path d="M14 -50C40 -58 42 -26 31 -10C30 -24 26 -36 14 -40Z" fill="${w}"/>`,
        cap + `<circle cx="18" cy="-49" r="4.5" fill="${aks}"/>`,
      ];
    case "cepol":
      return [
        `<circle cx="0" cy="-58" r="11" fill="${w}"/>`,
        poni +
          `<path d="M-9 -52Q0 -48 9 -52" stroke="${aks}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      ];
    case "keriting":
      return [
        [-22, -14, -26, 22, 14, 26]
          .map((x, i) => `<circle cx="${x}" cy="${[-46, -54, -32, -46, -54, -32][i]}" r="10" fill="${w}"/>`)
          .join("") + `<circle cy="-56" r="11" fill="${w}"/>`,
        [-16, -6, 5, 15]
          .map((x, i) => `<circle cx="${x}" cy="${[-46, -50, -50, -46][i]}" r="8" fill="${w}"/>`)
          .join(""),
      ];
    case "hijab":
      return [
        `<path d="M0 -60C-33 -60 -34 -30 -31 -8C-29 4 29 4 31 -8C34 -30 33 -60 0 -60Z" fill="${aks}"/>`,
        `<path fill-rule="evenodd" d="M0 -60C-33 -60 -34 -30 -31 -8C-36 6 -32 18 -29 24Q0 38 29 24C32 18 36 6 31 -8C34 -30 33 -60 0 -60ZM0 -51.5C13 -51.5 19.5 -42 19.5 -31C19.5 -18 11 -9.5 0 -9.5C-11 -9.5 -19.5 -18 -19.5 -31C-19.5 -42 -13 -51.5 0 -51.5Z" fill="${aks}"/>` +
          garis("M-22 -6Q2 14 29 4", 2.2, "rgba(0,0,0,.18)"),
      ];
    case "peci":
      return [
        "",
        `<path d="M-24.5 -29A24.5 24.5 0 0 1 24.5 -29L22.5 -40H-22.5Z" fill="${w}"/><path d="M-23 -39L-20 -58Q0 -63 20 -58L23 -39Q0 -45 -23 -39Z" fill="#17171A"/>` +
          garis("M-20 -57.5Q0 -52 20 -57.5", 1.6, "rgba(255,255,255,.22)"),
      ];
    case "toga":
      return [
        "",
        cap +
          `<path d="M-19 -45V-54H19V-45Q0 -50 -19 -45Z" fill="#17171A"/><path d="M0 -68L34 -56.5L0 -46L-34 -56.5Z" fill="#222226"/>` +
          garis("M0 -57L25 -53V-40", 2.4, C.kuning) +
          `<circle cx="25" cy="-38" r="3.6" fill="${C.kuning}"/>`,
      ];
    case "topi":
      return [
        "",
        cap +
          `<path d="M-24.5 -38A24.5 22 0 0 1 24.5 -38Z" fill="${aks}"/><path d="M4 -42H33A5 5 0 0 1 33 -35.5H4Z" fill="${aks}"/>`,
      ];
    case "bando":
      return [
        `<path d="M-28 -30A28 28 0 0 1 28 -30V-14A8 8 0 0 1 20 -6H-20A8 8 0 0 1 -28 -14Z" fill="${w}"/>`,
        poni +
          `<path d="M-23 -44L-20 -66L-5 -54ZM23 -44L20 -66L5 -54Z" fill="${aks}"/>` +
          garis("M-23 -42A25 25 0 0 1 23 -42", 4, aks),
      ];
    default:
      return ["", ""];
  }
}
const TANGAN: Record<NamaTangan, Tangan> = {
  peace: (b, k) =>
    garis("M19 26L38 2", 13, b) +
    `<circle cx="39" cy="-1" r="7.5" fill="${k}"/>` +
    garis("M37 -6L32 -20M42 -6L47 -19", 5.2, k),
  peaceKiri: (b, k) => `<g transform="scale(-1 1)">${TANGAN.peace(b, k)}</g>`,
  angkat: (b, k) =>
    garis("M19 24L42 -34M-19 24L-42 -34", 13, b) +
    `<circle cx="43" cy="-38" r="7.5" fill="${k}"/><circle cx="-43" cy="-38" r="7.5" fill="${k}"/>`,
  hati: (b, k) =>
    garis("M19 26L36 4", 13, b) +
    `<circle cx="37" cy="1" r="7.5" fill="${k}"/><path transform="translate(38 -17)" d="M0 7C-10 0 -8 -8 -3.5 -8C-1.5 -8 0 -6 0 -5C0 -6 1.5 -8 3.5 -8C8 -8 10 0 0 7Z" fill="${C.merah}" stroke="#fff" stroke-width="1.6"/>`,
  dagu: (b, k) => garis("M19 28L31 2L14 -7", 12, b) + `<circle cx="13" cy="-8" r="7" fill="${k}"/>`,
};
export const KERUPUK = (X: number, y: number, r = 17) =>
  `<g transform="translate(${X} ${y})"><circle r="${r}" fill="#FFF4DA" stroke="#D9BE86" stroke-width="1.6"/>${[0.72, 0.44, 0.18].map((k, i) => `<path d="M${-r * k} 0${[...Array(6)].map((_, j) => `a${(((r * k) / 6) * 1.15).toFixed(2)} ${((r * k) / 5).toFixed(2)} 0 0 ${j % 2} ${((r * k) / 3).toFixed(2)} 0`).join("")}" fill="none" stroke="#D9BE86" stroke-width="1.7" transform="rotate(${i * 55})"/>`).join("")}</g>`;
const UJUNG = {
  hati: (X: number, y: number, k: string) =>
    `<path d="M${X + 0.4} ${y + 15}C${X - 8} ${y + 9} ${X - 17} ${y + 1} ${X - 16} ${y - 8}C${X - 15} ${y - 17} ${X - 4} ${y - 17} ${X + 0.4} ${y - 8}Z" fill="#fff"/>` +
    garis(
      `M${X} ${y + 15}C${X - 8} ${y + 9} ${X - 17} ${y + 1} ${X - 16} ${y - 8}C${X - 15} ${y - 17} ${X - 4} ${y - 17} ${X} ${y - 8}`,
      6,
      k,
    ),
  tos: (X: number, y: number, k: string) =>
    garis(`M${X - 4.2} ${y + 9}V${y - 13}`, 8.4, k) +
    garis(`M${X - 7} ${y + 5}L${X - 13} ${y - 3}`, 5, k) +
    garis(`M${X - 13} ${y - 19}l-6 -6M${X - 4} ${y - 23}v-8`, 2.8, C.kuning),
  genggam: (X: number, y: number, k: string) => `<circle cx="${X - 13}" cy="${y + 2}" r="6.8" fill="${k}"/>`,
  kerupuk: (X: number, y: number, k: string) =>
    KERUPUK(X, y - 6) + `<circle cx="${X - 15}" cy="${y + 2}" r="6.5" fill="${k}"/>`,
};

export const raih =
  (jenis: keyof typeof UJUNG, arah: 1 | -1, X: number, y: number): Tangan =>
  (baju, kulit) => {
    const u = jenis === "tos" ? [X - 5, y + 8] : jenis === "hati" ? [X - 12, y + 10] : [X - 16, y + 3];
    return `<g transform="scale(${arah} 1)">${garis(`M17 30Q${(17 + u[0]) / 2 + 6} ${Math.max(30, u[1]) + 14} ${u[0]} ${u[1]}`, 12, baju)}${UJUNG[jenis](X, y, kulit)}</g>`;
  };

export type OpsiOrang = Tokoh & {
  x?: number;
  y?: number;
  s?: number;
  r?: number;
  muka?: Muka;
  tangan?: NamaTangan | Tangan | "";
};

export type OpsiIsi = Omit<OpsiOrang, "x" | "y" | "s" | "r">;

export function isiOrang(o: OpsiIsi) {
  const { kulit = K.b, baju = C.tinta, gaya, muka = "senyum", tangan, aks = C.kuning } = o;
  const [belakang, depan] = rambut(gaya, o.rambut ?? RAMBUT, aks);
  const [mata, mulut] = EKSPRESI[muka];
  const motif =
    o.motif === "garis"
      ? garis("M-23 38H23M-23 52H23M-23 66H23", 5, "rgba(255,255,255,.85)")
      : o.motif === "kemeja"
        ? garis("M-9 2L0 14L9 2M0 14V120", 2.4, "rgba(255,255,255,.55)")
        : "";
  const kacamata = o.kacamata
    ? garis("M-1.5 -32H1.5", 2.3) +
      `<g fill="rgba(255,255,255,.25)" stroke="${C.tinta}" stroke-width="2.3"><circle cx="-9" cy="-32" r="7.3"/><circle cx="9" cy="-32" r="7.3"/></g>`
    : "";
  const lengan =
    typeof tangan === "function" ? tangan(baju, kulit) : tangan ? TANGAN[tangan](baju, kulit) : "";
  return `${belakang}<path d="M-23 200V23A23 23 0 0 1 23 23V200Z" fill="${baju}"/>${motif}<circle cy="-30" r="24" fill="${kulit}"/><g fill="#F0777B" opacity=".42"><circle cx="-14.5" cy="-24.5" r="4"/><circle cx="14.5" cy="-24.5" r="4"/></g><g class="mata" fill="${C.tinta}">${MUKA[mata]}</g>${MULUT[mulut]}${depan}${kacamata}${lengan}`;
}

export const orang = ({ x = 0, y = 0, s = 1, r = 0, ...o }: OpsiOrang) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${isiOrang(o)}</g>`;

const krem = "#F4F1EA";
export const GENG = {
  kampus: [
    { gaya: "hijab", aks: krem, baju: C.tinta, kulit: K.b },
    { gaya: "pendek", kacamata: true, baju: krem, kulit: K.c },
    { gaya: "keriting", baju: C.kuning, kulit: K.d },
  ],
  pasangan: [
    { gaya: "poni", aks: C.merah, baju: krem, kulit: K.a },
    { gaya: "pendek", baju: C.tinta, kulit: K.b },
  ],
  lebaran: [
    { gaya: "peci", baju: krem, kulit: K.c, motif: "kemeja" },
    { gaya: "hijab", aks: "#BFD8C6", baju: "#2F6B4F", kulit: K.b },
    { gaya: "kuncir", aks: C.kuning, baju: krem, kulit: K.b, kecil: true },
  ],
  wisuda: [
    { gaya: "toga", baju: "#222226", kulit: K.b },
    { gaya: "hijab", aks: C.kuning, baju: "#7A2230", kulit: K.c },
    { gaya: "toga", baju: "#222226", kulit: K.a },
  ],
  kantor: [
    { gaya: "cepol", aks: C.kuning, baju: krem, kulit: K.b, motif: "garis" },
    { gaya: "topi", aks: C.hijau, baju: "#2B3A55", kulit: K.d },
    { gaya: "panjang", baju: "#F2B8C6", kulit: K.a },
  ],
  konser: [
    { gaya: "bando", aks: "#FF7EB6", baju: C.tinta, kulit: K.a },
    { gaya: "keriting", baju: krem, kulit: K.c, motif: "garis" },
  ],
  sahabat: [
    { gaya: "kuncir", aks: C.merah, baju: "#2B3A55", kulit: K.c },
    { gaya: "panjang", baju: C.kuning, kulit: K.b },
  ],
  sendiri: [{ gaya: "poni", aks: C.kuning, baju: C.tinta, kulit: K.b, kacamata: true }],
  dimas: [{ gaya: "pendek", baju: "#2B3A55", kulit: K.c }],
  rani: [{ gaya: "hijab", aks: "#F2B8C6", baju: krem, kulit: K.b }],
} as const satisfies Record<string, readonly Tokoh[]>;
export type NamaGeng = keyof typeof GENG;
export type Pose = readonly [number, number, number, Muka, (NamaTangan | Tangan)?];
export const POSE: Record<1 | 2 | 3, readonly (readonly Pose[])[]> = {
  3: [
    [
      [0, 0, 0, "senyum"],
      [0, -7, 0, "senyum"],
      [0, 2, 0, "senyum"],
    ],
    [
      [-1, 2, -6, "kedip", "peaceKiri"],
      [0, -3, 0, "ngakak"],
      [1, 2, 6, "senyum", "peace"],
    ],
    [
      [3, 8, 9, "ketawa"],
      [0, -15, 0, "ngakak"],
      [-3, 8, -9, "ketawa"],
    ],
    [
      [5, 5, 9, "manyun"],
      [2, -4, 5, "melet"],
      [-3, 2, -10, "ketawa", "hati"],
    ],
  ],
  2: [
    [
      [0, 0, 0, "senyum"],
      [0, -5, 0, "senyum"],
    ],
    [
      [-1, 0, -6, "kedip", "peaceKiri"],
      [1, 0, 6, "ngakak", "peace"],
    ],
    [
      [6, 3, 10, "ketawa"],
      [-6, -2, -9, "ketawa"],
    ],
    [
      [1, 4, 6, "manyun"],
      [3, -4, 2, "kaget"],
    ],
  ],
  1: [
    [[0, 0, 0, "senyum"]],
    [[-8, 0, -8, "kedip", "peace"]],
    [[0, 6, 0, "ngakak", "angkat"]],
    [[-4, 2, 8, "melet", "hati"]],
  ],
};

export type OpsiAdegan = {
  w?: number;
  h?: number;
  geng?: NamaGeng | readonly Tokoh[];
  pose?: number | readonly Pose[];
  bg?: string;
  zoom?: number;
};
export const lebarAdegan = (w: number, h: number) => (120 * w) / h;
export type Letak = { ke: number; x: number; y: number; r: number; s: number; tokoh: OpsiIsi };

export function susunGeng({ w = 160, h = 120, geng = "kampus", pose = 0, zoom = 1 }: OpsiAdegan): Letak[] {
  const g: readonly Tokoh[] = typeof geng === "string" ? GENG[geng] : geng;
  const n = Math.min(3, g.length) as 1 | 2 | 3;
  const P = typeof pose === "number" ? POSE[n][pose % 4] : pose;
  const H = 120;
  const W = lebarAdegan(w, h);
  const z = Math.min({ 1: 1.16, 2: 1.1, 3: 0.93 }[n], W / { 1: 78, 2: 122, 3: 176 }[n]) * zoom;
  const jarak = (n === 3 ? 50 : 55) * z;
  const y0 = Math.max(H - 34 * z - 4 + (1 - z) * 10, 9 + 62 * z);
  const urut = n === 3 ? [1, 0, 2] : n === 2 ? [0, 1] : [0];
  return urut.map((i) => {
    const [dx, dy, r, muka, tangan] = P[i];
    const o = g[i];
    return {
      ke: i,
      x: W / 2 + (i - (n - 1) / 2) * jarak + dx * z,
      y: y0 + dy * z + (o.kecil ? 20 * z : 0),
      s: z * (o.kecil ? 0.8 : 1),
      r,
      tokoh: { ...o, muka, tangan },
    };
  });
}

export function fotoContoh({ bg = C.biru, ...o }: OpsiAdegan = {}) {
  const W = lebarAdegan(o.w ?? 160, o.h ?? 120);
  const isi = susunGeng(o)
    .map(({ tokoh, x, y, s, r }) => orang({ ...tokoh, x, y, s, r }))
    .join("");
  return `<rect x="-10" y="-10" width="${W + 20}" height="140" fill="${bg}"/>${isi}`;
}

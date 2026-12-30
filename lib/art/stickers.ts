import { C, T, sanitize, line, type FontName } from "./base";
import { DAISY } from "./frame-art";
import { cracker } from "./people";
import { PROP, bubble, whiteOutline } from "./props";

const fill = (d: string, color: string, weight = 2.4) =>
  `<path d="${d}" fill="${color}" stroke="${C.ink}" stroke-width="${weight}" stroke-linejoin="round" stroke-linecap="round"/>`;

const face = (eyes: string, mouth: string, color: string = C.yellow) =>
  `<circle r="22" fill="${color}" stroke="${C.ink}" stroke-width="2.6"/><circle cx="-13" cy="6" r="3.8" fill="#F0777B" opacity=".6"/><circle cx="13" cy="6" r="3.8" fill="#F0777B" opacity=".6"/>${eyes}${mouth}`;
const DOT_EYES = `<circle cx="-7.5" cy="-3" r="2.7" fill="${C.ink}"/><circle cx="7.5" cy="-3" r="2.7" fill="${C.ink}"/>`;

export type StickerGroup = "wear" | "food" | "things" | "words" | "faces";
export type StickerKind = { id: string; name: string; group: StickerGroup; art: string };

const define = (id: string, name: string, group: StickerGroup, art: string, outline = 2.2): StickerKind => ({
  id,
  name,
  group,
  art: outline ? whiteOutline(art, outline) : art,
});

export const STICKERS: readonly StickerKind[] = [
  define(
    "glasses",
    "Kacamata hitam",
    "wear",
    `${line("M-7 -4Q0 -9 7 -4M-36 -7L-46 -11M36 -7L46 -11", 4)}<path d="M-38 -9H-6Q-6 11 -21 11T-38 -9ZM6 -9H38Q38 11 21 11T6 -9Z" fill="${C.ink}"/>${line("M-31 -4L-25 4M13 -4L19 4", 2.6, "#fff")}`,
  ),
  define(
    "mustache",
    "Kumis",
    "wear",
    `<path d="M0 -4C-7 -13 -19 -10 -23 -1C-26 5 -32 5 -36 1C-33 13 -19 15 -9 9C-5 7 -2 4 0 1C2 4 5 7 9 9C19 15 33 13 36 1C32 5 26 5 23 -1C19 -10 7 -13 0 -4Z" fill="${C.ink}"/>`,
  ),
  define(
    "crown",
    "Mahkota",
    "wear",
    `${fill("M-30 14L-36 -16L-16 -3L0 -26L16 -3L36 -16L30 14Z", C.yellow)}<circle cx="0" cy="5" r="4" fill="${C.red}"/><circle cx="-16" cy="6" r="3" fill="${C.blue}"/><circle cx="16" cy="6" r="3" fill="${C.blue}"/><circle cx="-36" cy="-17" r="3.6" fill="${C.red}"/><circle cx="0" cy="-27" r="3.6" fill="${C.red}"/><circle cx="36" cy="-17" r="3.6" fill="${C.red}"/>`,
  ),
  define(
    "catEars",
    "Kuping kucing",
    "wear",
    `${line("M-34 16A34 30 0 0 1 34 16", 5)}${fill("M-37 -2L-33 -36L-8 -14Z", "#FF7EB6")}${fill("M37 -2L33 -36L8 -14Z", "#FF7EB6")}<path d="M-30 -9L-28 -25L-16 -14ZM30 -9L28 -25L16 -14Z" fill="#fff" opacity=".7"/>`,
  ),
  define(
    "peci",
    "Peci",
    "wear",
    `<path d="M-30 15L-26 -15Q0 -23 26 -15L30 15Q0 6 -30 15Z" fill="${C.ink}"/>${line("M-26 -14Q0 -7 26 -14", 1.8, "rgba(255,255,255,.35)")}`,
  ),
  define(
    "strawHat",
    "Caping",
    "wear",
    `${fill("M0 -26L48 13Q0 25 -48 13Z", "#E3C07A")}${line("M0 -26L-26 18M0 -26V20M0 -26L26 18M-29 -2Q0 5 29 -2", 1.6, "#A9803C")}`,
  ),
  define("gradCap", "Toga", "wear", `<g transform="scale(1.7)">${PROP.gradCap()}</g>`, 2.6),
  define("partyHat", "Topi pesta", "wear", PROP.partyHat()),
  define(
    "blush",
    "Pipi merah",
    "wear",
    `<ellipse cx="-26" cy="0" rx="11" ry="7.5" fill="#FF6B7D" opacity=".6"/><ellipse cx="26" cy="0" rx="11" ry="7.5" fill="#FF6B7D" opacity=".6"/>${line("M-31 3L-28 -3M-25 3L-22 -3M21 3L24 -3M27 3L30 -3", 1.8, "#C7283D")}`,
    0,
  ),
  define(
    "tears",
    "Air mata",
    "wear",
    `<path d="M-20 -14C-30 2 -28 14 -20 14S-10 2 -20 -14ZM20 -14C10 2 12 14 20 14S30 2 20 -14Z" fill="#58B9FF" stroke="${C.ink}" stroke-width="2.2"/>${line("M-23 5Q-22 9 -19 9M17 5Q18 9 21 9", 2, "#fff")}`,
  ),

  define("fruitIce", "Es buah", "food", PROP.fruitIce()),
  define("fritters", "Gorengan", "food", PROP.fritters()),
  define("cracker", "Kerupuk", "food", cracker(0, 0, 22)),
  define("noodles", "Mi rebus", "food", PROP.noodles()),
  define("pineappleTart", "Nastar", "food", PROP.pineappleTart()),
  define("ketupat", "Ketupat", "food", PROP.ketupat()),
  define("coffee", "Kopi", "food", PROP.coffee()),
  define("cake", "Kue", "food", PROP.cake()),
  define("iceCream", "Es krim", "food", PROP.iceCream()),
  define(
    "watermelon",
    "Semangka",
    "food",
    `${fill("M-32 -8A33 33 0 0 0 32 -8Z", C.green)}<path d="M-26 -8A27 27 0 0 0 26 -8Z" fill="#fff"/><path d="M-23 -8A24 24 0 0 0 23 -8Z" fill="#FF4F5E"/>${line("M-11 -1v2M0 2v2M11 -1v2M-5 7v2M6 7v2", 2.8)}`,
  ),

  define("heart", "Hati", "things", `<g transform="scale(3)">${PROP.heart("#FF5C77")}</g>`, 3),
  define("sparkle", "Kilau", "things", `<g transform="scale(2)">${PROP.sparkle()}</g>`, 3),
  define("flowers", "Bunga", "things", PROP.flowers()),
  define("daisy", "Aster", "things", `<g transform="scale(1.9)">${DAISY(C.ink)}</g>`),
  define("calendar", "Tanggal tua", "things", `<g transform="scale(1.2)">${PROP.calendar()}</g>`),
  define(
    "postmark",
    "Cap pos",
    "things",
    `<g transform="rotate(-11)"><circle r="29" fill="#fff" stroke="#274690" stroke-width="2.6"/><circle r="22" fill="none" stroke="#274690" stroke-width="1.4"/>${T(0, -5, "KOTA", 8, { f: "Gabarito", w: 800, c: "#274690" })}${T(0, 5.4, "KANGEN", 10.4, { f: "Gabarito", w: 900, c: "#274690", max: 38 })}${T(0, 14, "24 JAM", 7, { f: "Gabarito", w: 800, c: "#274690" })}${line("M32 -9q5 -5.4 10 0t10 0M33 0q5 -5.4 10 0t10 0M32 9q5 -5.4 10 0t10 0", 2.4, "#274690")}</g>`,
  ),
  define(
    "megaphone",
    "Toa",
    "things",
    `${fill("M-8 -11L30 -28V28L-8 11Z", C.red)}${fill("M-24 -11H-8V11H-24A8 8 0 0 1 -32 3V-3A8 8 0 0 1 -24 -11Z", "#fff")}${fill("M-20 11H-10L-6 29H-15Z", "#48515A", 2.2)}${line("M38 -13L48 -19M40 0H52M38 13L48 19", 3.4)}`,
  ),
  define("trophy", "Piala", "things", PROP.trophy()),
  define("money", "Uang", "things", PROP.money()),
  define("clock", "Jam", "things", PROP.clock()),
  define("mic", "Mik", "things", PROP.mic()),
  define("ticket", "Tiket", "things", PROP.ticket()),
  define("gift", "Kado", "things", PROP.gift()),
  define(
    "sandals",
    "Sandal",
    "things",
    `<g transform="rotate(-16)"><rect x="-23" y="-27" width="20" height="50" rx="10" fill="${C.blue}" stroke="${C.ink}" stroke-width="2.4"/>${line("M-13 -14L-21 5M-13 -14L-5 5", 4, "#fff")}</g><g transform="rotate(13)"><rect x="4" y="-23" width="20" height="50" rx="10" fill="${C.blue}" stroke="${C.ink}" stroke-width="2.4"/>${line("M14 -10L6 9M14 -10L22 9", 4, "#fff")}</g>`,
  ),
  define("fly", "Lalat", "things", `<g transform="scale(1.3)">${PROP.fly()}</g>`),
  define("cloud", "Mendung", "things", PROP.cloud()),
  define("umbrella", "Payung", "things", `<g transform="scale(.7)">${PROP.umbrella()}</g>`, 3),

  define("ciiis", "Ciiis!", "words", PROP.ciiis(26), 0),
  define(
    "haha",
    "HAHA",
    "words",
    T(0, 0, "HAHAHA", 24, { f: "Gabarito", w: 900, c: "#fff", outline: C.ink, outlineWidth: 5 }),
    0,
  ),
  define("approved", "SAH!", "words", `<g transform="rotate(-12) scale(1.3)">${PROP.approved()}</g>`),
  define("knock", "TOK TOK!", "words", PROP.knock()),
  define(
    "gas",
    "Gas!",
    "words",
    `<g transform="rotate(-7)"><rect x="-31" y="-19" width="62" height="38" rx="19" fill="${C.red}" stroke="${C.ink}" stroke-width="2.6"/>${T(0, 8.5, "GAS!", 25, { f: "Gabarito", w: 900, c: "#fff" })}</g>`,
  ),
  define("otw", "OTW", "words", bubble(0, 0, 74, "OTW (mandi)", -1, 11), 2),
  define(
    "paid",
    "LUNAS",
    "words",
    `<g transform="rotate(-10)"><rect x="-38" y="-17" width="76" height="34" rx="5" fill="#fff" stroke="${C.green}" stroke-width="4"/>${T(0, 8.5, "LUNAS", 23, { f: "Gabarito", w: 900, c: C.green })}</g>`,
  ),
  define(
    "pov",
    "Baru bangun",
    "words",
    `<rect x="-47" y="-14" width="94" height="28" rx="4" fill="${C.yellow}" stroke="${C.ink}" stroke-width="2.4"/>${T(0, 5, "baru bangun", 14, { f: "Marker", w: 400 })}`,
  ),
  define(
    "hundred",
    "Nilai 100",
    "words",
    `<g transform="rotate(-8)">${T(0, 9, "100", 34, { f: "Marker", w: 400, c: C.red })}${line("M-30 17Q0 12 31 15M-24 24Q2 19 27 22", 3.2, C.red)}</g>`,
  ),
  define(
    "circled",
    "Lingkaran",
    "words",
    line("M30 -24C4 -36 -44 -30 -47 -2C-50 26 6 32 34 20C58 9 52 -20 20 -27C4 -30 -14 -30 -28 -26", 4, C.red),
    0,
  ),
  define("truce", "Damai", "words", PROP.truce()),
  define("revision", "Revisi", "words", PROP.revision()),

  define("happy", "Senang", "faces", face(DOT_EYES, line("M-7.5 5q7.5 8 15 0", 3))),
  define(
    "laugh",
    "Ngakak",
    "faces",
    face(
      line("M-12 -2q4 -5 8 0M4 -2q4 -5 8 0", 2.8),
      `<path d="M-10 4H10A10 10.5 0 0 1 -10 4Z" fill="#7C1420"/><path d="M-7 4H7V7H-7Z" fill="#fff"/>`,
    ),
  ),
  define(
    "tongueOut",
    "Melet",
    "faces",
    face(
      line("M-12 -2q4 -5 8 0", 2.8) + `<circle cx="7.5" cy="-3" r="2.7" fill="${C.ink}"/>`,
      `${line("M-8 5q8 5 16 0", 3)}<path d="M0 7.5h7v5a3.5 3.5 0 0 1 -7 0Z" fill="#F0777B"/>`,
    ),
  ),
  define("flat", "Datar", "faces", face(DOT_EYES, line("M-7 8H7", 3), "#8FD0FF")),
  define(
    "surprised",
    "Kaget",
    "faces",
    face(
      `<circle cx="-7.5" cy="-4" r="5.4" fill="#fff" stroke="${C.ink}" stroke-width="1.8"/><circle cx="7.5" cy="-4" r="5.4" fill="#fff" stroke="${C.ink}" stroke-width="1.8"/><circle cx="-7.5" cy="-4" r="2" fill="${C.ink}"/><circle cx="7.5" cy="-4" r="2" fill="${C.ink}"/>`,
      `<ellipse cy="9" rx="4.6" ry="5.6" fill="#7C1420"/>`,
      "#FF9E5E",
    ),
  ),
  define(
    "pout",
    "Manyun",
    "faces",
    face(line("M-12 -4H-4M4 -4H12", 2.8), line("M-6 10Q0 4 6 10", 3), "#F2B8C6"),
  ),
];

export const GROUPS: readonly { id: StickerGroup; name: string }[] = [
  { id: "wear", name: "Aksesori" },
  { id: "food", name: "Makanan" },
  { id: "things", name: "Benda" },
  { id: "words", name: "Kata-kata" },
  { id: "faces", name: "Ekspresi" },
];

const ART_BY_ID = new Map(STICKERS.map((kind) => [kind.id, kind.art]));

export type Sticker = {
  id: string;
  kind: string;
  x: number;
  y: number;
  s: number;
  r: number;
  flip?: boolean;
  text?: string;
  font?: FontName;
  color?: string;
  background?: "outline" | "ribbon" | "plain";
};

export const STICKER_FONTS: readonly { id: FontName; name: string; weight: number }[] = [
  { id: "Gabarito", name: "Tebal", weight: 900 },
  { id: "Jakarta", name: "Rapi", weight: 700 },
  { id: "Marker", name: "Spidol", weight: 400 },
  { id: "Typewriter", name: "Mesin tik", weight: 400 },
  { id: "Mono", name: "Struk", weight: 700 },
];
export const TEXT_COLORS = [
  "#FFFFFF",
  C.ink,
  C.red,
  C.blue,
  C.yellow,
  "#FF7EB6",
  C.green,
  "#7B2FF2",
] as const;

const dark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 150;
};

export function drawSticker(sticker: Sticker): string {
  if (sticker.text === undefined) return ART_BY_ID.get(sticker.kind) ?? "";
  const font = sticker.font ?? "Gabarito";
  const weight = STICKER_FONTS.find((f) => f.id === font)?.weight ?? 700;
  const color = sticker.color ?? "#FFFFFF";
  const contrast = dark(color) ? "#FFFFFF" : C.ink;
  const rows = sticker.text.split("\n").slice(0, 4);
  const y0 = 8 - ((rows.length - 1) * 25) / 2;
  if (sticker.background === "ribbon") {
    const width = Math.max(...rows.map((row) => sanitize(row).length)) * 13 + 18;
    return rows
      .map(
        (row, i) =>
          `<rect x="${-width / 2}" y="${y0 + i * 29 - 21}" width="${width}" height="29" rx="5" fill="${color}"/>${T(0, y0 + i * 29, row, 21, { f: font, w: weight, c: contrast, max: width - 12 })}`,
      )
      .join("");
  }
  return rows
    .map((row, i) =>
      T(0, y0 + i * 25, row, 24, {
        f: font,
        w: weight,
        c: color,
        ...(sticker.background === "plain" ? {} : { outline: contrast, outlineWidth: 5 }),
      }),
    )
    .join("");
}

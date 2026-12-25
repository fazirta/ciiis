import { encode } from "uqr";
import { C, T, round } from "./base";
import { smallLogo } from "./logo";

export function qrPath(text: string) {
  const { data, size } = encode(text, { ecc: "M", border: 0 });
  let d = "";
  data.forEach((row, y) => {
    for (let x = 0; x < size; x++) {
      if (!row[x]) continue;
      const start = x;
      while (x + 1 < size && row[x + 1]) x++;
      const n = x - start + 1;
      d += `M${start} ${y}h${n}v1h${-n}z`;
    }
  });
  return { d, size };
}

export const qr = (text: string, x: number, y: number, side: number, color: string = C.ink) => {
  const { d, size } = qrPath(text);
  return `<path transform="translate(${x} ${y}) scale(${round((side / size) * 1000) / 1000})" d="${d}" fill="${color}"/>`;
};

export const HEADLINES = [
  "Foto dulu, yuk!",
  "Jangan pulang sebelum foto!",
  "Scan di sini buat foto",
  "Udah foto belum?",
] as const;

export type CardContent = {
  link: string;
  headline: string;
  name: string;
  details: string;
  paper: string;
  text: string;
  count: number;
};
const CAPTIONS: Record<number, string> = {
  1: "Scan QR-nya, langsung foto",
  3: "Scan QR-nya, foto 3 kali",
};
export const CARD_SIZE = { w: 420, h: 592 } as const;

function wrapLines(s: string, max: number) {
  const lines: string[] = [""];
  for (const word of s.split(" ")) {
    const last = lines.length - 1;
    if (lines[last] && (lines[last] + " " + word).length > max) lines.push(word);
    else lines[last] = lines[last] ? `${lines[last]} ${word}` : word;
  }
  return lines;
}

export function tableCard(content: CardContent) {
  const { w, h } = CARD_SIZE;
  const lines = wrapLines(content.headline, 15).slice(0, 3);
  const fontSize = lines.length > 2 ? 38 : 46;
  const y0 = lines.length > 2 ? 62 : 74;
  const qrY = y0 + (lines.length - 1) * fontSize * 1.02 + 26;
  const side = 262;
  return (
    `<rect width="${w}" height="${h}" fill="${content.paper}"/>` +
    lines
      .map((t, i) =>
        T(w / 2, y0 + i * fontSize * 1.02, t, fontSize, {
          f: "Gabarito",
          w: 900,
          c: content.text,
          max: w - 44,
        }),
      )
      .join("") +
    `<rect x="${(w - side) / 2}" y="${qrY}" width="${side}" height="${side}" fill="#fff"/>` +
    qr(content.link, (w - side) / 2 + 20, qrY + 20, side - 40) +
    T(w / 2, qrY + side + 34, CAPTIONS[content.count] ?? "Scan QR-nya, foto 4 kali", 18, {
      w: 700,
      c: content.text,
      max: w - 44,
    }) +
    T(w / 2, h - 62, content.name, 22, { f: "Gabarito", w: 800, c: content.text, max: w - 44 }) +
    T(w / 2, h - 42, content.details, 13, { w: 600, c: content.text, max: w - 44 }) +
    smallLogo(w / 2, h - 34, 22, content.text)
  );
}

import { C, round } from "./base";

export const rect = (x: number, y: number, w: number, h: number, color: string, rest = "") =>
  `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" fill="${color}"${rest}/>`;

export const times = <R>(n: number, f: (i: number) => R) => Array.from({ length: n }, (_, i) => f(i));

export const circle = (x: number, y: number, r: number, color: string, rest = "") =>
  `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${color}"${rest}/>`;

export function barcode(x: number, y: number, h: number, k = 2.4, color: string = C.ink) {
  let px = 0;
  let s = "";
  [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 1, 2].forEach((v, i) => {
    if (i % 2 === 0) s += rect(x + px, y, v * k, h, color);
    px += v * k;
  });
  return s;
}

export function zigzag(w: number, h: number, n: number, color: string) {
  const step = w / n / 2;
  const topEdge = times(n, () => `l${round(step)} 6l${round(step)} -6`).join("");
  const bottomEdge = times(n, () => `l${round(-step)} 6l${round(-step)} -6`).join("");
  return `<path d="M0 0${topEdge}V${h - 6}${bottomEdge}Z" fill="${color}"/>`;
}

const PETALS = 8;
const BULGE = 1.1;
const HALF_CHORD = Math.sin(Math.PI / PETALS);
const REACH = Math.cos(Math.PI / PETALS) + HALF_CHORD * (BULGE - Math.sqrt(BULGE ** 2 - 1));

export function flowerPath(x: number, y: number, w: number, h: number) {
  const [rx, ry] = [w / 2 / REACH, h / 2 / REACH];
  const corner = (i: number) => {
    const angle = ((i - 0.5) / PETALS) * 2 * Math.PI - Math.PI / 2;
    return `${round(x + w / 2 + rx * Math.cos(angle))} ${round(y + h / 2 + ry * Math.sin(angle))}`;
  };
  const arc = `A${round(rx * HALF_CHORD * BULGE)} ${round(ry * HALF_CHORD * BULGE)} 0 0 1 `;
  return `M${corner(0)}${times(PETALS, (i) => arc + corner(i + 1)).join("")}Z`;
}

export function stampPath(w: number, h: number, pitch = 9, r = 2.7) {
  const side = (length: number, dx: number, dy: number) => {
    const n = Math.round(length / pitch);
    const flat = length / n / 2 - r;
    const edge = `l${round(dx * flat)} ${round(dy * flat)}`;
    return `${edge}a${r} ${r} 0 0 0 ${round(dx * 2 * r)} ${round(dy * 2 * r)}${edge}`.repeat(n);
  };
  return `M0 0${side(w, 1, 0)}${side(h, 0, 1)}${side(w, -1, 0)}${side(h, 0, -1)}Z`;
}

const NARROW = /[ijlI.,:;'!|()\s]/;
const WIDE = /[mwMW@%]/;
export const estimateWidth = (text: string, size: number) =>
  size *
  Array.from(text).reduce(
    (sum, char) =>
      sum + (NARROW.test(char) ? 0.3 : WIDE.test(char) ? 0.9 : /[A-Z0-9]/.test(char) ? 0.68 : 0.57),
    0,
  );

export function twoLines(text: string): [string, string] {
  const words = text.trim().split(/\s+/);
  let best: [string, string] = [text.trim(), ""];
  for (let i = 1; i < words.length; i++) {
    const option: [string, string] = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    if (Math.max(option[0].length, option[1].length) < Math.max(best[0].length, best[1].length))
      best = option;
  }
  return best;
}

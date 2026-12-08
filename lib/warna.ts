import { C } from "./seni/dasar";

const kanal = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const jadiHex = (n: readonly number[]) =>
  `#${n.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

export function terang(hex: string) {
  const [r, g, b] = kanal(hex).map((x) => {
    const v = x / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const warnaTeks = (alas: string) => (terang(alas) > 0.2 ? C.tinta : C.kertas);

export function warnaTurunan(hex: string) {
  const ke = terang(hex) > 0.6 ? 0 : 255;
  const kuat = terang(hex) > 0.6 ? 0.1 : 0.2;
  return jadiHex(kanal(hex).map((x) => x + (ke - x) * kuat));
}

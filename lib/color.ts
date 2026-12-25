import { C } from "./art/base";

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb: readonly number[]) =>
  `#${rgb.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

export function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((x) => {
    const v = x / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const textColorOn = (background: string) => (luminance(background) > 0.2 ? C.ink : C.paper);

export function patternShade(hex: string) {
  const toward = luminance(hex) > 0.6 ? 0 : 255;
  const strength = luminance(hex) > 0.6 ? 0.1 : 0.2;
  return toHex(channels(hex).map((x) => x + (toward - x) * strength));
}

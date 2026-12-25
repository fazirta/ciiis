export const C = {
  red: "#DB1514",
  blue: "#0090FF",
  ink: "#141414",
  paper: "#FFFFFF",
  gray: "#EEF1F4",
  yellow: "#FFC414",
  darkRed: "#A30D0C",
  darkBlue: "#0059B3",
  green: "#1E8A5A",
} as const;
export const SKIN = { a: "#F3CBA5", b: "#DDA274", c: "#BE7F50", d: "#8F5A37" } as const;
export const line = (d: string, w = 3, c: string = C.ink) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const round = (n: number) => Math.round(n * 100) / 100;

export const place = (x: number, y: number, s: number, content: string, r = 0) =>
  `<g transform="translate(${round(x)} ${round(y)}) rotate(${r}) scale(${round(s)})">${content}</g>`;

export const sanitize = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type FontName = "Gabarito" | "Jakarta" | "Mono" | "Marker" | "Typewriter";
export type TextOptions = {
  f?: FontName;
  w?: number;
  c?: string;
  a?: "start" | "middle" | "end";
  max?: number;
  outline?: string;
  outlineWidth?: number;
};

export const T = (x: number, y: number, content: string, size: number, o: TextOptions = {}) =>
  `<text x="${round(x)}" y="${round(y)}" font-size="${size}" font-family="${o.f ?? "Jakarta"}" font-weight="${o.w ?? 600}" fill="${o.c ?? C.ink}" text-anchor="${o.a ?? "middle"}"${o.max ? ` data-max-width="${o.max}"` : ""}${o.outline ? ` stroke="${o.outline}" stroke-width="${o.outlineWidth ?? 2}" stroke-linejoin="round" paint-order="stroke"` : ""}>${sanitize(content)}</text>`;

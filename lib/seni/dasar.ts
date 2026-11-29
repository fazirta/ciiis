export const C = {
  merah: "#DB1514",
  biru: "#0090FF",
  tinta: "#141414",
  kertas: "#FFFFFF",
  abu: "#EEF1F4",
  kuning: "#FFC414",
  merahTua: "#A30D0C",
  biruTua: "#0059B3",
  hijau: "#1E8A5A",
} as const;
export const K = { a: "#F3CBA5", b: "#DDA274", c: "#BE7F50", d: "#8F5A37" } as const;
export const garis = (d: string, w = 3, c: string = C.tinta) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const b = (n: number) => Math.round(n * 100) / 100;

export const di = (x: number, y: number, s: number, isi: string, r = 0) =>
  `<g transform="translate(${b(x)} ${b(y)}) rotate(${r}) scale(${b(s)})">${isi}</g>`;

export const aman = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type Huruf = "Gabarito" | "Jakarta" | "Mono" | "Spidol" | "Ketik";
export type OpsiTeks = {
  f?: Huruf;
  w?: number;
  c?: string;
  a?: "start" | "middle" | "end";
  maks?: number;
  tepi?: string;
  tebalTepi?: number;
};

export const T = (x: number, y: number, isi: string, ukuran: number, o: OpsiTeks = {}) =>
  `<text x="${b(x)}" y="${b(y)}" font-size="${ukuran}" font-family="${o.f ?? "Jakarta"}" font-weight="${o.w ?? 600}" fill="${o.c ?? C.tinta}" text-anchor="${o.a ?? "middle"}"${o.maks ? ` data-maks="${o.maks}"` : ""}${o.tepi ? ` stroke="${o.tepi}" stroke-width="${o.tebalTepi ?? 2}" stroke-linejoin="round" paint-order="stroke"` : ""}>${aman(isi)}</text>`;

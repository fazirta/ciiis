import type { FrameId } from "./frames";

const POSTERS: readonly string[] = ["koran", "rapor", "pasfoto", "kalender", "ktp"] satisfies FrameId[];

export const sampleWidths = (id: string): readonly number[] =>
  POSTERS.includes(id) ? [160, 320, 640, 960] : [160, 320, 480];

export const sampleSize = (id: FrameId) =>
  id === "ktp" ? { w: 960, h: 608 } : { w: POSTERS.includes(id) ? 960 : 480, h: 1440 };

export const samplePath = (id: FrameId) => `/samples/${id}.webp`;

export function sampleSizes(id: FrameId, height: number, wideHeight: number) {
  const { w, h } = sampleSize(id);
  const width = (n: number) => `${Math.floor((n * w) / h)}px`;
  return `(min-width: 48rem) ${width(wideHeight)}, ${width(height)}`;
}

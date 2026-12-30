import { round } from "./base";

export type Pen = "marker" | "neon" | "highlighter";
export type Stroke = { id: string; pen: Pen; color: string; size: number; points: readonly number[] };

export const PENS: readonly { id: Pen; name: string }[] = [
  { id: "marker", name: "Spidol" },
  { id: "neon", name: "Neon" },
  { id: "highlighter", name: "Stabilo" },
];
export const PEN_SIZES = [
  { id: "thin", name: "Tipis", size: 1.8 },
  { id: "medium", name: "Sedang", size: 3.4 },
  { id: "thick", name: "Tebal", size: 6.4 },
] as const;
export type PenSizeId = (typeof PEN_SIZES)[number]["id"];

export function strokePath(points: readonly number[]) {
  const at = (i: number) => `${round(points[i * 2])} ${round(points[i * 2 + 1])}`;
  const count = points.length / 2;
  if (count === 1) return `M${at(0)}l.01 0`;
  let d = `M${at(0)}`;
  for (let i = 1; i < count - 1; i++) {
    const x = (points[i * 2] + points[i * 2 + 2]) / 2;
    const y = (points[i * 2 + 1] + points[i * 2 + 3]) / 2;
    d += `Q${at(i)} ${round(x)} ${round(y)}`;
  }
  return `${d}L${at(count - 1)}`;
}

export function drawStroke({ pen, color, size, points }: Stroke) {
  const d = strokePath(points);
  const layer = (width: number, stroke: string, opacity = 1) =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${round(width)}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
  if (pen === "highlighter") return layer(size * 2.4, color, 0.45);
  if (pen === "neon")
    return layer(size * 3, color, 0.22) + layer(size * 1.9, color, 0.6) + layer(size * 0.8, "#FFFFFF");
  return layer(size, color);
}

function distanceToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const [dx, dy] = [bx - ax, by - ay];
  const length = dx * dx + dy * dy;
  const t = length ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / length)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

export function touchesStroke({ points, size }: Stroke, x: number, y: number, reach: number) {
  const last = points.length - 2;
  for (let i = 0; i <= last; i += 2) {
    const next = Math.min(i + 2, last);
    if (distanceToSegment(x, y, points[i], points[i + 1], points[next], points[next + 1]) <= reach + size / 2)
      return true;
  }
  return false;
}

export const resizeStroke = (stroke: Stroke, kx: number, ky: number): Stroke => ({
  ...stroke,
  size: stroke.size * Math.sqrt(kx * ky),
  points: stroke.points.map((n, i) => n * (i % 2 ? ky : kx)),
});

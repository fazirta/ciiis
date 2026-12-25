import { C, T } from "./art/base";
import { smallLogo } from "./art/logo";
import type { FrameArt, Slot } from "./frames";

export type Layout = "strip4" | "strip3" | "grid4" | "large1" | "story3";
export type Pattern = "plain" | "checks" | "stripes" | "dots" | "hearts" | "stars";

export type CustomFrame = {
  id: string;
  name: string;
  createdAt: number;
  kind: "layout" | "upload";
  layout: Layout;
  paper: string;
  patternColor: string;
  pattern: Pattern;
  radius: number;
  title: string;
  footer: string;
  text: string;
  background?: Blob;
  overlay?: { image: Blob; w: number; h: number; slots: Slot[] };
};

type Geometry = { w: number; h: number; slots: Slot[]; titleY: number; footerY: number };
const column = (n: number, x: number, y: number, w: number, h: number, gap: number): Slot[] =>
  Array.from({ length: n }, (_, i) => ({ x, y: y + i * (h + gap), w, h, photo: i }));

export const LAYOUTS: Record<Layout, { name: string; count: 1 | 3 | 4; geometry: Geometry }> = {
  strip4: {
    name: "Strip 4 foto",
    count: 4,
    geometry: { w: 200, h: 600, slots: column(4, 14, 48, 172, 118, 7), titleY: 34, footerY: 566 },
  },
  strip3: {
    name: "Strip 3 foto",
    count: 3,
    geometry: { w: 200, h: 600, slots: column(3, 14, 52, 172, 152, 8), titleY: 37, footerY: 556 },
  },
  grid4: {
    name: "Kotak 2 × 2",
    count: 4,
    geometry: {
      w: 400,
      h: 600,
      slots: Array.from({ length: 4 }, (_, i) => ({
        x: 18 + (i % 2) * 186,
        y: 74 + Math.floor(i / 2) * 234,
        w: 178,
        h: 226,
        photo: i,
      })),
      titleY: 50,
      footerY: 568,
    },
  },
  large1: {
    name: "Satu foto besar",
    count: 1,
    geometry: {
      w: 400,
      h: 500,
      slots: [{ x: 20, y: 20, w: 360, h: 380, photo: 0 }],
      titleY: 440,
      footerY: 468,
    },
  },
  story3: {
    name: "Satu besar, dua kecil",
    count: 3,
    geometry: {
      w: 400,
      h: 600,
      slots: [
        { x: 18, y: 72, w: 364, h: 270, photo: 0 },
        { x: 18, y: 352, w: 177, h: 186, photo: 1 },
        { x: 205, y: 352, w: 177, h: 186, photo: 2 },
      ],
      titleY: 50,
      footerY: 568,
    },
  },
};

const HEART = "M0 6C-9 0 -7 -7 -3 -7C-1 -7 0 -5 0 -4C0 -5 1 -7 3 -7C7 -7 9 0 0 6Z";
const STAR = "M0 -7L1.8 -2.2L7 -2L3 1.2L4.4 6.2L0 3.4L-4.4 6.2L-3 1.2L-7 -2L-1.8 -2.2Z";

export function pattern(kind: Pattern, w: number, h: number, color: string) {
  if (kind === "plain") return "";
  let s = "";
  if (kind === "stripes") {
    for (let x = 0; x < w; x += 40) s += `<rect x="${x}" y="0" width="20" height="${h}" fill="${color}"/>`;
    return s;
  }
  const gap = kind === "checks" ? 25 : 28;
  for (let r = 0; r * gap < h + gap; r++)
    for (let c = 0; c * gap < w + gap; c++) {
      const [x, y] = [c * gap, r * gap];
      if (kind === "checks") {
        if ((r + c) % 2) s += `<rect x="${x}" y="${y}" width="${gap}" height="${gap}" fill="${color}"/>`;
        continue;
      }
      const px = x + (r % 2 ? gap / 2 : 0);
      if (kind === "dots") s += `<circle cx="${px}" cy="${y}" r="5" fill="${color}"/>`;
      else
        s += `<path d="${kind === "hearts" ? HEART : STAR}" transform="translate(${px} ${y})" fill="${color}"/>`;
    }
  return s;
}

export function drawCustomFrame(frame: CustomFrame, watermark: boolean): FrameArt {
  if (frame.kind === "upload" && frame.overlay) {
    const { w, h, slots } = frame.overlay;
    return { w, h, back: "", slots, front: watermark ? smallLogo(w - 30, h - 20, 14, C.paper) : "" };
  }
  const geometry = LAYOUTS[frame.layout].geometry;
  const large = geometry.w > 200;
  return {
    w: geometry.w,
    h: geometry.h,
    back: `<rect width="${geometry.w}" height="${geometry.h}" fill="${frame.paper}"/>${frame.background ? "" : pattern(frame.pattern, geometry.w, geometry.h, frame.patternColor)}`,
    slots: geometry.slots.map((s) => ({ ...s, r: frame.radius })),
    front:
      T(geometry.w / 2, geometry.titleY, frame.title, large ? 30 : 21, {
        f: "Gabarito",
        w: 900,
        c: frame.text,
        max: geometry.w - 36,
      }) +
      T(geometry.w / 2, geometry.footerY, frame.footer, large ? 14 : 10, {
        w: 700,
        c: frame.text,
        max: geometry.w - 36,
      }) +
      (watermark ? smallLogo(geometry.w / 2, geometry.footerY + 6, large ? 20 : 17, frame.text) : ""),
  };
}

export const customPhotoCount = (frame: CustomFrame) =>
  frame.kind === "upload" && frame.overlay
    ? Math.max(1, frame.overlay.slots.length)
    : LAYOUTS[frame.layout].count;

export const newCustomFrame = (): CustomFrame => ({
  id: crypto.randomUUID().slice(0, 8),
  name: "Frame buatanku",
  createdAt: Date.now(),
  kind: "layout",
  layout: "strip4",
  paper: "#FFC414",
  patternColor: "#FFD75E",
  pattern: "checks",
  radius: 0,
  title: "GENG KITA",
  footer: "foto rame-rame",
  text: C.ink,
});

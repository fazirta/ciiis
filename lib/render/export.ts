import type { FrameArt, Slot } from "../frames";
import { activeFilter, drawFrame, photoCount, slotProp, type Design } from "../design";
import { C } from "../art/base";
import { smallLogo } from "../art/logo";
import { jpegWithDpi } from "./dpi";
import { preparePhoto } from "./photo";
import { toBlob, canvas, paint, type Ctx } from "./canvas";
import { loadStripFonts, paintStrip, composeStrip, type StripContent } from "./strip";

export const STORY_BACKGROUNDS = [
  { id: "split", name: "Merah-biru", colors: [C.red, C.blue], logo: "#FFFFFF" },
  { id: "yellow", name: "Kuning", colors: [C.yellow], logo: C.ink },
  { id: "pink", name: "Pink", colors: ["#FFB3C1"], logo: "#7A2230" },
  { id: "black", name: "Hitam", colors: [C.ink], logo: "#FFFFFF" },
] as const;
export type BackgroundId = (typeof STORY_BACKGROUNDS)[number]["id"];

export async function loadDesign(design: Design, side = 1920): Promise<StripContent> {
  const frame = drawFrame(design);
  const filter = activeFilter(design);
  const n = Math.min(photoCount(design), design.photos.length);
  const photos = [];
  for (const photo of design.photos.slice(0, n))
    photos.push(await preparePhoto(photo, filter, design.strength, side));
  const custom = design.frame === "custom" ? design.custom : null;
  return {
    frame,
    photos,
    prop: (s) => slotProp(design, s),
    stickers: design.stickers,
    strokes: design.strokes,
    backImage: custom?.background ? await createImageBitmap(custom.background) : undefined,
    frontImage: custom?.overlay ? await createImageBitmap(custom.overlay.image) : undefined,
  };
}

const strip2x6 = (art: FrameArt) => art.w === 200;

export async function renderStrip(design: Design) {
  const content = await loadDesign(design);
  const scale = strip2x6(content.frame) ? 6 : 4;
  const el = await composeStrip(content, scale);
  return { el, dpi: scale * 100 };
}

export const stripJpeg = async (design: Design) => {
  const { el, dpi } = await renderStrip(design);
  return jpegWithDpi(await toBlob(el, "image/jpeg", 0.93), dpi);
};

export function paintBackground(ctx: Ctx, id: BackgroundId, w: number, h: number) {
  const background = STORY_BACKGROUNDS.find((x) => x.id === id) ?? STORY_BACKGROUNDS[0];
  background.colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect((i * w) / background.colors.length, 0, w, h);
  });
  return background;
}

export function paintWithShadow(
  ctx: Ctx,
  el: HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 0,
) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((r * Math.PI) / 180);
  ctx.shadowColor = "rgba(0,0,0,.3)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  ctx.drawImage(el, -w / 2, -h / 2, w, h);
  ctx.restore();
}

export const storyPlacement = (frame: { w: number; h: number }) => {
  const scale = Math.min(1410 / frame.h, 960 / frame.w);
  const [w, h] = [frame.w * scale, frame.h * scale];
  return { x: (1080 - w) / 2, y: (1880 - h) / 2, w, h, scale };
};

export async function storyJpeg(design: Design, background: BackgroundId) {
  const content = await loadDesign(design);
  const pos = storyPlacement(content.frame);
  const strip = await composeStrip(content, pos.scale);
  const [el, ctx] = canvas(1080, 1920);
  const { logo } = paintBackground(ctx, background, 1080, 1920);
  paintWithShadow(ctx, strip, pos.x, pos.y, pos.w, pos.h, strip2x6(content.frame) ? -2 : 0);
  if (design.watermark) paint(ctx, smallLogo(540, 1770, 84, logo));
  return toBlob(el, "image/jpeg", 0.93);
}

function cutLines(ctx: Ctx, lines: readonly (readonly [number, number, number, number])[]) {
  ctx.save();
  ctx.strokeStyle = "#9AA4AE";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of lines) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();
  ctx.restore();
}

export async function printJpeg(design: Design) {
  const content = await loadDesign(design);
  const { w, h } = content.frame;
  const [el, ctx] = canvas(1200, 1800);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 1200, 1800);
  if (strip2x6(content.frame)) {
    const strip = await composeStrip(content, 3);
    ctx.drawImage(strip, 0, 0);
    ctx.drawImage(strip, 600, 0);
    cutLines(ctx, [[600, 0, 600, 1800]]);
  } else if (w > h) {
    const width = 1011;
    const height = Math.round((width * h) / w);
    const strip = await composeStrip(content, width / w);
    const x = (1200 - width) / 2;
    [230, 230 + height + 60].forEach((y) => ctx.drawImage(strip, x, y));
  } else {
    const scale = Math.min(1200 / w, 1800 / h);
    const strip = await composeStrip(content, scale);
    ctx.drawImage(strip, (1200 - strip.width) / 2, (1800 - strip.height) / 2);
  }
  return jpegWithDpi(await toBlob(el, "image/jpeg", 0.94), 300);
}

export type Piece = Pick<Slot, "w" | "h" | "r" | "shape"> & { photos: number[]; content: StripContent };

export function splitPieces(
  design: Pick<Design, "frame">,
  content: StripContent,
  edge = (_h: number) => 0,
): Piece[] {
  const perSheet = design.frame === "duo" ? 2 : 1;
  return Array.from({ length: Math.ceil(content.photos.length / perSheet) }, (_, i) => {
    const sources = Array.from({ length: perSheet }, (_, n) => i * perSheet + n).map((photo) => ({
      ...(content.frame.slots.find((s) => s.photo === photo) ?? content.frame.slots[0]),
      photo,
    }));
    const [x0, y0] = [Math.min(...sources.map((s) => s.x)), Math.min(...sources.map((s) => s.y))];
    const w = Math.max(...sources.map((s) => s.x + s.w)) - x0;
    const h = Math.max(...sources.map((s) => s.y + s.h)) - y0;
    const margin = edge(h);
    return {
      w,
      h,
      ...(perSheet === 1 ? { r: sources[0].r, shape: sources[0].shape } : {}),
      photos: sources.map((s) => s.photo),
      content: {
        frame: {
          w: w + margin * 2,
          h: h + margin * 2,
          back: "",
          front: "",
          slots: sources.map((s, n) => ({
            ...s,
            x: s.x - x0 + margin,
            y: s.y - y0 + margin,
            r: margin ? s.r : 0,
            shape: margin ? s.shape : undefined,
            tilt: 0,
            photo: n,
          })),
        },
        photos: sources.map((s) => content.photos[s.photo]),
        prop: (s) => content.prop?.(sources[s.photo]) ?? "",
      },
    };
  });
}

export async function singleJpegs(design: Design): Promise<Blob[]> {
  const content = await loadDesign(design);
  const results: Blob[] = [];
  for (const p of splitPieces(design, content))
    results.push(await toBlob(await composeStrip(p.content, 1600 / Math.max(p.w, p.h)), "image/jpeg", 0.92));
  return results;
}

export async function renderPreview(design: Design, side: number, width: number) {
  const content = await loadDesign(design, side);
  await loadStripFonts(content, content.frame.slots.map((s) => content.prop?.(s) ?? "").join(""));
  const [el, ctx] = canvas(width, (width * content.frame.h) / content.frame.w);
  paintStrip(ctx, content, width / content.frame.w);
  return el;
}

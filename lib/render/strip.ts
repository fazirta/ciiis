import { isRound, type FrameArt, type Slot } from "../frames";
import { sceneWidth } from "../art/people";
import { flowerPath } from "../art/shapes";
import { drawStroke, type Stroke } from "../art/doodle";
import { drawSticker, type Sticker } from "../art/stickers";
import { canvas, paint, loadFonts, type Ctx } from "./canvas";

export type Crop = { x: number; y: number; s: number };
export type PreparedPhoto = { image: CanvasImageSource; w: number; h: number; crop: Crop; mirror: boolean };
export type StripContent = {
  frame: FrameArt;
  photos: readonly (PreparedPhoto | null)[];
  prop?: (slot: Slot) => string;
  stickers?: readonly Sticker[];
  strokes?: readonly Stroke[];
  emptyBackground?: (slot: Slot) => string;
  backImage?: CanvasImageSource;
  frontImage?: CanvasImageSource;
};

export const CENTERED: Crop = { x: 0, y: 0, s: 1 };

export function cropArea(iw: number, ih: number, sw: number, sh: number, crop: Crop) {
  const scale = Math.max(sw / iw, sh / ih) * crop.s;
  const w = sw / scale;
  const h = sh / scale;
  return { x: ((iw - w) / 2) * (1 + crop.x), y: ((ih - h) / 2) * (1 + crop.y), w, h };
}

export type Outline = Omit<Slot, "photo" | "tilt">;
export function outlinePath({ x, y, w, h, r = 0, shape }: Outline) {
  if (shape === "flower") return new Path2D(flowerPath(x, y, w, h));
  const path = new Path2D();
  if (r) path.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  else path.rect(x, y, w, h);
  return path;
}

function paintPhoto(ctx: Ctx, s: Slot, photo: PreparedPhoto | null, prop: string, empty: string) {
  const outline = outlinePath(s);
  ctx.save();
  ctx.clip(outline);
  if (photo) {
    const area = cropArea(
      photo.w,
      photo.h,
      s.w,
      s.h,
      photo.mirror ? { ...photo.crop, x: -photo.crop.x } : photo.crop,
    );
    ctx.save();
    ctx.translate(s.x + (photo.mirror ? s.w : 0), s.y);
    if (photo.mirror) ctx.scale(-1, 1);
    ctx.drawImage(photo.image, area.x, area.y, area.w, area.h, 0, 0, s.w, s.h);
    ctx.restore();
  } else if (empty) {
    ctx.fillStyle = empty;
    ctx.fillRect(s.x, s.y, s.w, s.h);
  }
  ctx.restore();
  if (!prop) return;
  ctx.save();
  if (!isRound(s)) ctx.clip(outline);
  ctx.translate(s.x, s.y);
  ctx.scale(s.h / 120, s.h / 120);
  paint(ctx, prop);
  ctx.restore();
}

function paintFull(ctx: Ctx, image: CanvasImageSource, w: number, h: number) {
  const { width: iw, height: ih } = image as ImageBitmap;
  const area = cropArea(iw, ih, w, h, CENTERED);
  ctx.drawImage(image, area.x, area.y, area.w, area.h, 0, 0, w, h);
}

export function paintStrip(ctx: Ctx, content: StripContent, scale: number) {
  const {
    frame,
    photos,
    prop,
    stickers = [],
    strokes = [],
    emptyBackground,
    backImage,
    frontImage,
  } = content;
  ctx.save();
  ctx.scale(scale, scale);
  paint(ctx, frame.back);
  if (backImage) paintFull(ctx, backImage, frame.w, frame.h);
  const n = photos.length;
  for (const s of frame.slots) {
    ctx.save();
    if (s.tilt) {
      const [cx, cy] = [s.x + s.w / 2, s.y + s.h / 2];
      ctx.translate(cx, cy);
      ctx.rotate((s.tilt * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }
    paintPhoto(ctx, s, n ? photos[s.photo % n] : null, prop?.(s) ?? "", emptyBackground?.(s) ?? "");
    ctx.restore();
  }
  if (frontImage) ctx.drawImage(frontImage, 0, 0, frame.w, frame.h);
  paint(ctx, frame.front);
  for (const sticker of stickers) {
    ctx.save();
    ctx.translate(sticker.x, sticker.y);
    ctx.rotate((sticker.r * Math.PI) / 180);
    ctx.scale(sticker.flip ? -sticker.s : sticker.s, sticker.s);
    paint(ctx, drawSticker(sticker));
    ctx.restore();
  }
  for (const stroke of strokes) paint(ctx, drawStroke(stroke));
  ctx.restore();
}

export const slotWidth = (s: Slot) => sceneWidth(s.w, s.h);

export async function loadStripFonts(content: Pick<StripContent, "frame" | "stickers">, extra = "") {
  await loadFonts(
    content.frame.front + content.frame.back + (content.stickers ?? []).map(drawSticker).join("") + extra,
  );
}

export async function composeStrip(content: StripContent, scale: number) {
  await loadStripFonts(content, content.prop ? content.frame.slots.map(content.prop).join("") : "");
  const [el, ctx] = canvas(content.frame.w * scale, content.frame.h * scale);
  paintStrip(ctx, content, scale);
  return el;
}

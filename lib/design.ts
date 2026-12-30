import {
  FRAMES,
  findFrame,
  initialTexts,
  type FrameArt,
  type FrameId,
  type Slot,
  type FrameColor,
} from "./frames";
import { drawCustomFrame, customPhotoCount, type CustomFrame } from "./custom-frame";
import { THEMES, DUO_THEMES, type ThemeId, type DuoThemeId } from "./themes";
import { findFilter, type FilterId } from "./render/filters";
import type { Crop } from "./render/strip";
import type { Stroke } from "./art/doodle";
import type { Sticker } from "./art/stickers";
import type { StripInfo } from "./track";
import { sceneWidth } from "./art/people";

export type Clip = { w: number; h: number; images: Blob[] };

export type PhotoScene = { theme: ThemeId; i: number } | { duoTheme: DuoThemeId; side: 0 | 1; i: number };

export type Photo = {
  id: string;
  blob: Blob;
  w: number;
  h: number;
  mirror: boolean;
  crop: Crop;
  scene: PhotoScene | null;
  clip?: Clip;
};

export type Design = {
  frame: FrameId | "custom";
  custom: CustomFrame | null;
  color: Partial<Record<FrameId, string>>;
  texts: Partial<Record<FrameId, Record<string, string>>>;
  theme: ThemeId | null;
  showProps: boolean;
  filter: FilterId | null;
  strength: number;
  stickers: Sticker[];
  strokes: Stroke[];
  watermark: boolean;
  date: string;
  event: { id: string; name: string } | null;
  photos: Photo[];
};

export const newDesign = (date: string): Design => ({
  frame: "polos",
  custom: null,
  color: {},
  texts: {},
  theme: "pasfoto",
  showProps: true,
  filter: null,
  strength: 1,
  stickers: [],
  strokes: [],
  watermark: true,
  date,
  event: null,
  photos: [],
});

export function frameColor(design: Pick<Design, "color">, id: FrameId): FrameColor {
  const f = FRAMES[id];
  return f.colors.find((color) => color.id === design.color[id]) ?? f.colors[0];
}
export const frameTexts = (design: Pick<Design, "texts" | "date">, id: FrameId) => ({
  ...initialTexts(FRAMES[id], design.date),
  ...design.texts[id],
});

type Shape = Pick<Design, "frame" | "custom" | "color" | "texts" | "watermark" | "date">;
export function drawFrame(design: Shape): FrameArt {
  if (design.frame === "custom" && design.custom) return drawCustomFrame(design.custom, design.watermark);
  const id = design.frame === "custom" ? "polos" : design.frame;
  return FRAMES[id].draw(frameColor(design, id), frameTexts(design, id), { watermark: design.watermark });
}

export const photoCount = (design: Pick<Design, "frame" | "custom">) =>
  design.frame === "custom"
    ? design.custom
      ? Math.min(6, customPhotoCount(design.custom))
      : 4
    : FRAMES[design.frame].count;

export const MAX_SHOTS = 4;
export const requiredPhotos = (design: Pick<Design, "frame" | "custom" | "event">) =>
  design.event ? Math.min(MAX_SHOTS, photoCount(design)) : MAX_SHOTS;
export const isDuo = (design: Pick<Design, "frame">) => design.frame === "duo";

export function describeStrip(design: Design): StripInfo {
  const scene = design.photos.find((photo) => photo.scene)?.scene;
  return {
    mode: design.event ? "event" : isDuo(design) ? "duo" : "booth",
    theme: scene && "duoTheme" in scene ? scene.duoTheme : (design.theme ?? "free"),
    frame: design.frame,
    color: design.frame === "custom" ? "custom" : frameColor(design, design.frame).id,
    filter: activeFilter(design).id,
    stickers: design.stickers.length,
    doodled: design.strokes.length > 0,
    address: design.watermark,
  };
}

export const activeFilter = (design: Pick<Design, "frame" | "filter">) =>
  findFilter(
    design.filter ??
      (design.frame === "custom" ? "original" : (findFrame(design.frame)?.filter ?? "original")),
  );

export function slotProp(design: Pick<Design, "showProps" | "photos">, s: Slot) {
  const photo = design.photos.length ? design.photos[s.photo % design.photos.length] : null;
  if (!design.showProps || !photo?.scene) return "";
  const W = sceneWidth(s.w, s.h);
  const scene = photo.scene;
  if ("theme" in scene) return THEMES[scene.theme].scenes[scene.i].prop(W);
  return `<g transform="translate(${scene.side ? 0 : W} 0)">${DUO_THEMES[scene.duoTheme].scenes[scene.i].prop(W * 2)}</g>`;
}

export function photoPrompt(photo: Pick<Photo, "scene">) {
  const scene = photo.scene;
  if (!scene) return "";
  return "theme" in scene
    ? THEMES[scene.theme].scenes[scene.i].prompt
    : DUO_THEMES[scene.duoTheme].scenes[scene.i].prompts[scene.side];
}

export const photoRatio = (design: Shape) => {
  const s = drawFrame(design).slots[0];
  return s.w / s.h;
};

import type { Frame, FrameArt } from "../frames";
import { THEMES } from "../themes";
import { samplePhoto, sceneWidth, type SceneOptions } from "../art/people";
import { findFilter, filterEngine } from "./filters";
import { canvas, paint } from "./canvas";
import { CENTERED, type PreparedPhoto, type StripContent } from "./strip";

const SCALE = 5;

export function portrait(o: SceneOptions & { w: number; h: number }, filter = "original"): PreparedPhoto {
  const [el, ctx] = canvas(o.w * SCALE, o.h * SCALE);
  ctx.scale((o.h * SCALE) / 120, (o.h * SCALE) / 120);
  paint(ctx, samplePhoto(o));
  const f = findFilter(filter);
  const ready = (image: HTMLCanvasElement): PreparedPhoto => ({
    image,
    w: image.width,
    h: image.height,
    crop: CENTERED,
    mirror: false,
  });
  if (!f.recipe) return ready(el);
  const [result, c] = canvas(el.width, el.height);
  c.drawImage(filterEngine()?.apply(el, el.width, el.height, f) ?? el, 0, 0);
  return ready(result);
}

export type SampleSource = Pick<Frame, "theme" | "sampleBackdrops" | "filter">;

export function sampleContent(art: FrameArt, f: SampleSource): StripContent {
  const theme = THEMES[f.theme];
  const count = Math.max(...art.slots.map((s) => s.photo)) + 1;
  return {
    frame: art,
    photos: Array.from({ length: count }, (_, i) => {
      const s = art.slots.find((x) => x.photo === i) ?? art.slots[0];
      return portrait(
        {
          w: s.w,
          h: s.h,
          crew: theme.crew,
          pose: theme.scenes[i % 4].poses,
          bg: f.sampleBackdrops[i % f.sampleBackdrops.length],
        },
        f.filter,
      );
    }),
    prop: (s) => theme.scenes[s.photo % 4].prop(sceneWidth(s.w, s.h)),
  };
}

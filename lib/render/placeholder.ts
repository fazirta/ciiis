import { DUO_BOX } from "../frames";
import { DUO_THEMES, type DuoThemeId } from "../themes";
import type { Photo } from "../design";
import { C } from "../art/base";
import { portrait } from "./sample-photos";
import { toBlob } from "./canvas";
import { CENTERED } from "./strip";

export async function placeholderPhotos(duoTheme: DuoThemeId, side: 0 | 1): Promise<Photo[]> {
  const { w, h } = DUO_BOX;
  return Promise.all(
    DUO_THEMES[duoTheme].scenes.map(async (scene, i) => {
      const photo = portrait({
        w,
        h,
        crew: side ? "dimas" : "rani",
        pose: [scene.pose(side ? -1 : 1, w, h)],
        bg: side ? C.blue : C.red,
      });
      return {
        id: `placeholder-${duoTheme}-${side}-${i}`,
        blob: await toBlob(photo.image as HTMLCanvasElement, "image/jpeg", 0.9),
        w: photo.w,
        h: photo.h,
        mirror: false,
        crop: CENTERED,
        scene: { duoTheme, side, i },
      };
    }),
  );
}

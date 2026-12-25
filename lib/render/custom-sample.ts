import { drawCustomFrame, type CustomFrame } from "../custom-frame";
import { C } from "../art/base";
import { sampleContent } from "./sample-photos";
import { composeStrip } from "./strip";

const SOURCE = { theme: "nongkrong", sampleBackdrops: [C.red, C.blue, C.yellow, C.blue] } as const;

export async function customSample(frame: CustomFrame, scale: number, watermark = true) {
  const art = drawCustomFrame(frame, watermark);
  const content = sampleContent(art, SOURCE);
  return composeStrip(
    {
      ...content,
      prop: undefined,
      backImage: frame.background ? await createImageBitmap(frame.background) : undefined,
      frontImage: frame.overlay ? await createImageBitmap(frame.overlay.image) : undefined,
    },
    scale * (200 / Math.min(art.w, 400)),
  );
}

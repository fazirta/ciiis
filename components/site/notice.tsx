import type { ReactNode } from "react";
import { Drawing } from "@/components/drawing";
import { C, SKIN } from "@/lib/art/base";
import { person } from "@/lib/art/people";

const PHOTO = { w: 160, h: 107, gap: 10 };
const STRIP = [C.red, C.blue, C.red, C.blue]
  .map((bg, i) => {
    const content =
      i === 1
        ? person({
            x: 151,
            y: 76,
            s: 0.92,
            r: 8,
            style: "bangs",
            accessory: C.yellow,
            shirt: C.yellow,
            skin: SKIN.b,
            expression: "shocked",
          })
        : i === 3
          ? person({ x: 74, y: 119, s: 0.92, style: "short", shirt: C.ink, skin: SKIN.c, expression: "flat" })
          : "";
    return `<svg x="${PHOTO.gap}" y="${PHOTO.gap + i * (PHOTO.h + PHOTO.gap)}" width="${PHOTO.w}" height="${PHOTO.h}"><rect width="100%" height="100%" fill="${bg}"/>${content}</svg>`;
  })
  .join("");
const HEIGHT = PHOTO.gap + 4 * (PHOTO.h + PHOTO.gap) + 34;

export function Notice({
  title,
  content,
  children,
}: {
  title: string;
  content: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-svh overflow-hidden bg-gray md:grid-cols-[1.2fr_1fr]">
      <div className="z-10 self-end px-5 pt-10 pb-6 md:self-center md:px-10 md:py-16">
        <h1 className="text-[15vw] md:text-[min(7.6vw,112px)]">{title}</h1>
        <p className="mt-4 max-w-100 text-lg leading-snug text-charcoal md:mt-6 md:text-xl">{content}</p>
        <div className="mt-6 flex flex-wrap gap-2.5 md:mt-8">{children}</div>
      </div>
      <Drawing
        box={`0 0 ${PHOTO.w + 2 * PHOTO.gap} ${HEIGHT}`}
        content={`<rect width="100%" height="100%" fill="#fff"/>${STRIP}`}
        className="alive mx-auto h-[62svh] w-auto rotate-3 self-start drop-shadow-[0_10px_24px_rgb(20_20_20/.18)] md:h-[92svh] md:self-end"
      />
    </main>
  );
}

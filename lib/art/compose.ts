import { DUO_BOX, DUO_COLORS, duoFrame } from "../frames";
import { DUO_THEMES, type DuoThemeId } from "../themes";
import { C } from "./base";
import { samplePhoto, sceneWidth } from "./people";

const clipTo = (id: string, s: { x: number; y: number; w: number; h: number; r?: number }, content: string) =>
  `<clipPath id="${id}"><rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r ?? 0}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${s.x} ${s.y}) scale(${s.h / 120})">${content}</g></g>`;

export function duoStripSvg(
  id: DuoThemeId,
  t: { left: string; right: string; bottom: string },
  side?: "left" | "right",
) {
  const { w, h } = DUO_BOX;
  const W = sceneWidth(w, h);
  const art = duoFrame(DUO_COLORS[0], t, { watermark: true });
  const photo = art.slots
    .map((s, i) => {
      const left = i % 2 === 0;
      if (side && left !== (side === "left")) return "";
      const scene = DUO_THEMES[id].scenes[i >> 1];
      return clipTo(
        `${id}${side ?? ""}${i}`,
        s,
        samplePhoto({
          w,
          h,
          crew: left ? "rani" : "dimas",
          pose: [scene.pose(left ? 1 : -1, w, h)],
          bg: left ? C.red : C.blue,
        }) + `<g transform="translate(${left ? W : 0} 0)">${scene.prop(W * 2)}</g>`,
      );
    })
    .join("");
  return { w: art.w, h: art.h, content: art.back + photo + art.front };
}

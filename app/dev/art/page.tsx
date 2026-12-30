import { notFound } from "next/navigation";
import { FRAME_LIST, DUO_COLORS, DUO_BOX, duoFrame, initialTexts, type Slot } from "@/lib/frames";
import { THEME_LIST, DUO_THEME_LIST, THEMES } from "@/lib/themes";
import { C } from "@/lib/art/base";
import { samplePhoto, sceneWidth } from "@/lib/art/people";
import { flowerPath } from "@/lib/art/shapes";

const Svg = ({ w, h, content, width }: { w: number; h: number; content: string; width: number }) => (
  <svg
    viewBox={`0 0 ${w} ${h}`}
    width={width}
    height={(width * h) / w}
    dangerouslySetInnerHTML={{ __html: content }}
  />
);

const outline = (s: Slot, rest = "") =>
  s.shape
    ? `<path d="${flowerPath(s.x, s.y, s.w, s.h)}"${rest}/>`
    : `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r ?? 0}"${rest}/>`;
const tilted = (s: Slot, content: string) =>
  s.tilt ? `<g transform="rotate(${s.tilt} ${s.x + s.w / 2} ${s.y + s.h / 2})">${content}</g>` : content;
const clip = (id: string, s: Slot, content: string) =>
  tilted(
    s,
    `<clipPath id="${id}">${outline(s)}</clipPath><g clip-path="url(#${id})"><g transform="translate(${s.x} ${s.y}) scale(${s.h / 120})">${content}</g></g>`,
  );

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="grid gap-8 bg-gray p-6">
      <section id="themes" className="grid gap-4">
        {THEME_LIST.map((theme) => (
          <div key={theme.id} className="flex gap-3">
            {theme.scenes.map((scene, i) => (
              <figure key={i}>
                <Svg
                  w={176}
                  h={125}
                  width={352}
                  content={`<g transform="scale(${125 / 120})">${samplePhoto({ w: 176, h: 125, crew: theme.crew, pose: scene.poses, bg: scene.background })}${scene.prop(sceneWidth(176, 125))}</g>`}
                />
                <figcaption className="text-sm font-bold">{scene.prompt}</figcaption>
              </figure>
            ))}
          </div>
        ))}
      </section>
      <section id="portraits" className="flex flex-wrap gap-2">
        {THEME_LIST.flatMap((theme) =>
          theme.scenes.map((scene, i) => (
            <Svg
              key={theme.id + i}
              w={87}
              h={120}
              width={130}
              content={`${samplePhoto({ w: 87, h: 120, crew: theme.crew, pose: scene.poses, bg: scene.background })}${scene.prop(87)}`}
            />
          )),
        )}
      </section>
      <section id="duos" className="flex flex-wrap gap-6">
        {DUO_THEME_LIST.map((theme) => {
          const art = duoFrame(
            DUO_COLORS[0],
            { left: "Yogyakarta", right: "Makassar", bottom: "Sampai ketemu bulan depan!" },
            { watermark: true },
          );
          const { w, h } = DUO_BOX;
          const W = sceneWidth(w, h);
          const photos = art.slots.map((s, i) => {
            const scene = theme.scenes[Math.floor(i / 2)];
            const left = i % 2 === 0;
            return clip(
              `s${theme.id}${i}`,
              s,
              samplePhoto({
                w,
                h,
                crew: left ? "rani" : "dimas",
                pose: [scene.pose(left ? 1 : -1, w, h)],
                bg: left ? C.red : C.blue,
              }) + `<g transform="translate(${left ? W : 0} 0)">${scene.prop(W * 2)}</g>`,
            );
          });
          return (
            <Svg
              key={theme.id}
              w={art.w}
              h={art.h}
              width={420}
              content={art.back + photos.join("") + art.front}
            />
          );
        })}
      </section>
      <section id="frames" className="flex flex-wrap items-start gap-5">
        {FRAME_LIST.map((f) => {
          const art = f.draw(f.colors[0], initialTexts(f, "14 Februari 2027"), { watermark: true });
          const theme = THEMES[f.theme];
          const photos = art.slots.map((s, i) => {
            const scene = theme.scenes[s.photo];
            return clip(
              `f${f.id}${i}`,
              s,
              samplePhoto({
                w: s.w,
                h: s.h,
                crew: theme.crew,
                pose: scene.poses,
                bg: f.sampleBackdrops[s.photo % f.sampleBackdrops.length],
              }) + scene.prop(sceneWidth(s.w, s.h)),
            );
          });
          return (
            <Svg
              key={f.id}
              w={art.w}
              h={art.h}
              width={art.w * 1.25}
              content={art.back + photos.join("") + art.front}
            />
          );
        })}
      </section>
      <section id="colors" className="flex flex-wrap items-start gap-3">
        {FRAME_LIST.flatMap((f) =>
          f.colors.slice(1).map((color) => {
            const art = f.draw(color, initialTexts(f, "14 Februari 2027"), { watermark: true });
            const photos = art.slots.map((s) =>
              tilted(s, outline(s, ` fill="${f.sampleBackdrops[s.photo % f.sampleBackdrops.length]}"`)),
            );
            return (
              <Svg
                key={f.id + color.id}
                w={art.w}
                h={art.h}
                width={art.w * 0.62}
                content={art.back + photos.join("") + art.front}
              />
            );
          }),
        )}
      </section>
    </main>
  );
}

"use client";

import { useEffect } from "react";
import {
  FRAME_LIST,
  FRAMES,
  DUO_BOX,
  DUO_COLORS,
  duoFrame,
  initialTexts,
  type Frame,
  type FrameId,
} from "@/lib/frames";
import { sampleContent, portrait } from "@/lib/render/sample-photos";
import { toBlob, canvas, paint, loadFonts } from "@/lib/render/canvas";
import { composeStrip } from "@/lib/render/strip";
import { THEMES, DUO_THEMES, type ThemeId } from "@/lib/themes";
import { C, T } from "@/lib/art/base";
import { LOGO_BOX, iconArt, logoArt } from "@/lib/art/logo";
import { sceneWidth } from "@/lib/art/people";
import { sampleWidths } from "@/lib/samples";

const GUEST_THEMES = ["bukber", "keluarga", "kantor", "konser", "nongkrong", "lebaran"] as const;
const guestStrip = (theme: ThemeId) => {
  const f = FRAMES.hajatan;
  const art = f.draw(f.colors[1], initialTexts(f, ""), { watermark: true });
  return composeStrip(
    sampleContent(art, { theme, sampleBackdrops: THEMES[theme].scenes.map((scene) => scene.background) }),
    1.8,
  );
};
const QUALITY: Partial<Record<FrameId, number>> = { koran: 0.55, struk: 0.6, pasfoto: 0.78 };

async function strip(f: Frame, scale: number, patch: Record<string, string> = {}) {
  const art = f.draw(f.colors[0], { ...initialTexts(f, "14 Februari 2027"), ...patch }, { watermark: true });
  return composeStrip(sampleContent(art, f), scale);
}

async function duoStrip(id: keyof typeof DUO_THEMES, scale: number) {
  const { w, h } = DUO_BOX;
  const W = sceneWidth(w, h);
  const theme = DUO_THEMES[id];
  const art = duoFrame(
    DUO_COLORS[0],
    { left: "Yogyakarta", right: "Makassar", bottom: "Sampai ketemu bulan depan!" },
    { watermark: true },
  );
  const photos = Array.from({ length: 8 }, (_, i) =>
    portrait({
      w,
      h,
      crew: i % 2 ? "dimas" : "rani",
      pose: [theme.scenes[i >> 1].pose(i % 2 ? -1 : 1, w, h)],
      bg: i % 2 ? C.blue : C.red,
    }),
  );
  return composeStrip(
    {
      frame: art,
      photos,
      prop: (s) =>
        `<g transform="translate(${s.photo % 2 ? 0 : W} 0)">${theme.scenes[s.photo >> 1].prop(W * 2)}</g>`,
    },
    scale,
  );
}

function icon(size: number, faces = true) {
  const [el, ctx] = canvas(size, size);
  ctx.scale(size / 100, size / 100);
  paint(ctx, iconArt(faces));
  return el;
}

async function ico(sizes: number[]) {
  const images = await Promise.all(sizes.map((size) => toBlob(icon(size, false), "image/png")));
  const header = new DataView(new ArrayBuffer(6 + sizes.length * 16));
  header.setUint16(2, 1, true);
  header.setUint16(4, sizes.length, true);
  let offset = header.byteLength;
  images.forEach((image, i) => {
    const entry = 6 + i * 16;
    header.setUint8(entry, sizes[i]);
    header.setUint8(entry + 1, sizes[i]);
    header.setUint16(entry + 4, 1, true);
    header.setUint16(entry + 6, 32, true);
    header.setUint32(entry + 8, image.size, true);
    header.setUint32(entry + 12, offset, true);
    offset += image.size;
  });
  return new Blob([header, ...images], { type: "image/x-icon" });
}

async function shareCard() {
  const [el, ctx] = canvas(1200, 630);
  const background = `<rect width="700" height="630" fill="${C.red}"/><rect x="700" width="500" height="630" fill="${C.blue}"/>`;
  paint(ctx, background);
  const [, , , logoH] = LOGO_BOX.split(" ").map(Number);
  ctx.save();
  ctx.translate(64, 56);
  ctx.scale(104 / logoH, 104 / logoH);
  ctx.translate(0, 60);
  paint(ctx, `<g color="#fff">${logoArt(C.red)}</g>`);
  ctx.restore();
  const title = ["Satu, dua,", "tiga, ciiis!"]
    .map((t, i) => T(60, 438 + i * 122, t, 128, { f: "Gabarito", w: 800, c: "#fff", a: "start" }))
    .join("");
  await loadFonts(title);
  paint(ctx, title);
  const placements: [Frame, number, number, number][] = [
    [FRAMES.bukber, 800, 330, -7],
    [FRAMES.polos, 985, 310, 4],
  ];
  for (const [f, x, y, r] of placements) {
    const image = await strip(f, 2);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((r * Math.PI) / 180);
    ctx.shadowColor = "rgba(0,0,0,.28)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.drawImage(image, -115, -345, 230, 690);
    ctx.restore();
  }
  return el;
}

function shrink(source: HTMLCanvasElement, width: number) {
  const [el, ctx] = canvas(width, Math.round((source.height * width) / source.width));
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, el.width, el.height);
  return el;
}

const readBlob = (blob: Blob) =>
  new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });

const dataUrl = async (el: HTMLCanvasElement, type: string, quality?: number) =>
  readBlob(await toBlob(el, type, quality));

export function SampleMaker() {
  useEffect(() => {
    const jobs: Record<string, () => Promise<string>> = {
      "app/favicon.ico": async () => readBlob(await ico([16, 32, 48])),
      "app/icon.png": async () => dataUrl(icon(192, false), "image/png"),
      "app/apple-icon.png": async () => dataUrl(icon(180), "image/png"),
      "public/icon-192.png": async () => dataUrl(icon(192), "image/png"),
      "public/icon-512.png": async () => dataUrl(icon(512), "image/png"),
      "app/opengraph-image.jpg": async () => dataUrl(await shareCard(), "image/jpeg", 0.9),
      "public/samples/duo.webp": async () => dataUrl(await duoStrip("kangen", 2.4), "image/webp", 0.86),
    };
    for (const f of FRAME_LIST) {
      const full = () => strip(f, f.id === "ktp" ? 1.6 : 2.4);
      const widths = sampleWidths(f.id);
      for (const width of widths) {
        const quality = QUALITY[f.id] ?? (width === widths.at(-1) ? 0.86 : 0.8);
        jobs[`public/samples/${width}/${f.id}.webp`] = async () =>
          dataUrl(shrink(await full(), width), "image/webp", quality);
      }
    }
    GUEST_THEMES.forEach((themeId, i) => {
      jobs[`public/samples/guest-${i + 1}.webp`] = async () =>
        dataUrl(await guestStrip(themeId), "image/webp", 0.82);
    });
    Object.assign(window, { sampleIds: Object.keys(jobs), makeSample: (k: string) => jobs[k]() });
  }, []);
  return <p className="p-8">Run npm run images.</p>;
}

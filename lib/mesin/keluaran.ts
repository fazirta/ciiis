import type { GambarFrame } from "../frame";
import { filterAktif, gambarFrame, jumlahFoto, propSlot, type Rancangan } from "../rancangan";
import { C } from "../seni/dasar";
import { logoKecil } from "../seni/merek";
import { jpegDpi } from "./dpi";
import { siapkanFoto } from "./foto";
import { jadiBlob, kanvas, lukis, type Ctx } from "./kanvas";
import { hurufSiap, lukisStrip, rakitStrip, type IsiStrip } from "./strip";

export const LATAR_STORY = [
  { id: "belah", nama: "Merah-biru", warna: [C.merah, C.biru], logo: "#FFFFFF" },
  { id: "kuning", nama: "Kuning", warna: [C.kuning], logo: C.tinta },
  { id: "jambu", nama: "Jambu", warna: ["#FFB3C1"], logo: "#7A2230" },
  { id: "hitam", nama: "Hitam", warna: [C.tinta], logo: "#FFFFFF" },
] as const;
export type IdLatar = (typeof LATAR_STORY)[number]["id"];

export async function isiRancangan(r: Rancangan, sisi = 1920): Promise<IsiStrip> {
  const frame = gambarFrame(r);
  const filter = filterAktif(r);
  const n = Math.min(jumlahFoto(r), r.foto.length);
  const foto = [];
  for (const f of r.foto.slice(0, n)) foto.push(await siapkanFoto(f, filter, r.kuat, sisi));
  const k = r.frame === "kustom" ? r.kustom : null;
  return {
    frame,
    foto,
    prop: (s) => propSlot(r, s),
    stiker: r.stiker,
    gambarBawah: k?.latar ? await createImageBitmap(k.latar) : undefined,
    gambarAtas: k?.hamparan ? await createImageBitmap(k.hamparan.gambar) : undefined,
  };
}

const strip2x6 = (g: GambarFrame) => g.w === 200;

export async function buatStrip(r: Rancangan) {
  const isi = await isiRancangan(r);
  const skala = strip2x6(isi.frame) ? 6 : 4;
  const el = await rakitStrip(isi, skala);
  return { el, dpi: skala * 100 };
}

export const jpegStrip = async (r: Rancangan) => {
  const { el, dpi } = await buatStrip(r);
  return jpegDpi(await jadiBlob(el, "image/jpeg", 0.93), dpi);
};

export function lukisLatar(ctx: Ctx, id: IdLatar, w: number, h: number) {
  const l = LATAR_STORY.find((x) => x.id === id) ?? LATAR_STORY[0];
  l.warna.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect((i * w) / l.warna.length, 0, w, h);
  });
  return l;
}

export function lukisBerbayang(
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

export const letakStory = (g: { w: number; h: number }) => {
  const skala = Math.min(1410 / g.h, 960 / g.w);
  const [w, h] = [g.w * skala, g.h * skala];
  return { x: (1080 - w) / 2, y: (1880 - h) / 2, w, h, skala };
};

export async function jpegStory(r: Rancangan, latar: IdLatar) {
  const isi = await isiRancangan(r);
  const l = letakStory(isi.frame);
  const strip = await rakitStrip(isi, l.skala);
  const [el, ctx] = kanvas(1080, 1920);
  const { logo } = lukisLatar(ctx, latar, 1080, 1920);
  lukisBerbayang(ctx, strip, l.x, l.y, l.w, l.h, strip2x6(isi.frame) ? -2 : 0);
  if (r.tanda) lukis(ctx, logoKecil(540, 1770, 84, logo));
  return jadiBlob(el, "image/jpeg", 0.93);
}

function garisPotong(ctx: Ctx, d: readonly (readonly [number, number, number, number])[]) {
  ctx.save();
  ctx.strokeStyle = "#9AA4AE";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  for (const [a, b, c, e] of d) {
    ctx.moveTo(a, b);
    ctx.lineTo(c, e);
  }
  ctx.stroke();
  ctx.restore();
}

export async function jpegCetak(r: Rancangan) {
  const isi = await isiRancangan(r);
  const { w, h } = isi.frame;
  const [el, ctx] = kanvas(1200, 1800);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 1200, 1800);
  if (strip2x6(isi.frame)) {
    const s = await rakitStrip(isi, 3);
    ctx.drawImage(s, 0, 0);
    ctx.drawImage(s, 600, 0);
    garisPotong(ctx, [[600, 0, 600, 1800]]);
  } else if (w > h) {
    const lebar = 1011;
    const tinggi = Math.round((lebar * h) / w);
    const s = await rakitStrip(isi, lebar / w);
    const x = (1200 - lebar) / 2;
    [230, 230 + tinggi + 60].forEach((y) => ctx.drawImage(s, x, y));
  } else {
    const skala = Math.min(1200 / w, 1800 / h);
    const s = await rakitStrip(isi, skala);
    ctx.drawImage(s, (1200 - s.width) / 2, (1800 - s.height) / 2);
  }
  return jpegDpi(await jadiBlob(el, "image/jpeg", 0.94), 300);
}

export async function jpegSatuan(r: Rancangan): Promise<Blob[]> {
  const isi = await isiRancangan(r);
  const hasil: Blob[] = [];
  for (let i = 0; i < isi.foto.length; i++) {
    const s = isi.frame.slot.find((x) => x.foto === i) ?? isi.frame.slot[0];
    const satu: IsiStrip = {
      frame: { w: s.w, h: s.h, bawah: "", atas: "", slot: [{ ...s, x: 0, y: 0, r: 0, foto: 0 }] },
      foto: [isi.foto[i]],
      prop: () => isi.prop?.({ ...s, foto: i }) ?? "",
    };
    hasil.push(await jadiBlob(await rakitStrip(satu, 1600 / Math.max(s.w, s.h)), "image/jpeg", 0.92));
  }
  return hasil;
}

export async function gambarKecil(r: Rancangan, sisi: number, lebar: number) {
  const isi = await isiRancangan(r, sisi);
  await hurufSiap(isi, isi.frame.slot.map((s) => isi.prop?.(s) ?? "").join(""));
  const [el, ctx] = kanvas(lebar, (lebar * isi.frame.h) / isi.frame.w);
  lukisStrip(ctx, isi, lebar / isi.frame.w);
  return el;
}

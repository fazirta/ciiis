import { keluarBingkai, type GambarFrame, type Slot } from "../frame";
import { lebarAdegan } from "../seni/orang";
import { gambarStiker, type Stiker } from "../seni/stiker";
import { kanvas, lukis, muatHuruf, type Ctx } from "./kanvas";

export type Geser = { x: number; y: number; s: number };
export type FotoSiap = { gambar: CanvasImageSource; w: number; h: number; geser: Geser; cermin: boolean };
export type IsiStrip = {
  frame: GambarFrame;
  foto: readonly (FotoSiap | null)[];
  prop?: (slot: Slot) => string;
  stiker?: readonly Stiker[];
  latarKosong?: (slot: Slot) => string;
  gambarBawah?: CanvasImageSource;
  gambarAtas?: CanvasImageSource;
};

export const TENGAH: Geser = { x: 0, y: 0, s: 1 };

export function areaPotong(fw: number, fh: number, sw: number, sh: number, g: Geser) {
  const skala = Math.max(sw / fw, sh / fh) * g.s;
  const w = sw / skala;
  const h = sh / skala;
  return { x: ((fw - w) / 2) * (1 + g.x), y: ((fh - h) / 2) * (1 + g.y), w, h };
}

function lukisFoto(ctx: Ctx, s: Slot, f: FotoSiap | null, prop: string, kosong: string) {
  const potong = () => {
    ctx.beginPath();
    if (s.r) ctx.roundRect(s.x, s.y, s.w, s.h, Math.min(s.r, s.w / 2, s.h / 2));
    else ctx.rect(s.x, s.y, s.w, s.h);
    ctx.clip();
  };
  ctx.save();
  potong();
  if (f) {
    const a = areaPotong(f.w, f.h, s.w, s.h, f.cermin ? { ...f.geser, x: -f.geser.x } : f.geser);
    ctx.save();
    ctx.translate(s.x + (f.cermin ? s.w : 0), s.y);
    if (f.cermin) ctx.scale(-1, 1);
    ctx.drawImage(f.gambar, a.x, a.y, a.w, a.h, 0, 0, s.w, s.h);
    ctx.restore();
  } else if (kosong) {
    ctx.fillStyle = kosong;
    ctx.fillRect(s.x, s.y, s.w, s.h);
  }
  ctx.restore();
  if (!prop) return;
  ctx.save();
  if (!keluarBingkai(s)) potong();
  ctx.translate(s.x, s.y);
  ctx.scale(s.h / 120, s.h / 120);
  lukis(ctx, prop);
  ctx.restore();
}

function lukisPenuh(ctx: Ctx, g: CanvasImageSource, w: number, h: number) {
  const { width: gw, height: gh } = g as ImageBitmap;
  const a = areaPotong(gw, gh, w, h, TENGAH);
  ctx.drawImage(g, a.x, a.y, a.w, a.h, 0, 0, w, h);
}

export function lukisStrip(ctx: Ctx, isi: IsiStrip, skala: number) {
  const { frame, foto, prop, stiker = [], latarKosong, gambarBawah, gambarAtas } = isi;
  ctx.save();
  ctx.scale(skala, skala);
  lukis(ctx, frame.bawah);
  if (gambarBawah) lukisPenuh(ctx, gambarBawah, frame.w, frame.h);
  const n = foto.length;
  for (const s of frame.slot)
    lukisFoto(ctx, s, n ? foto[s.foto % n] : null, prop?.(s) ?? "", latarKosong?.(s) ?? "");
  if (gambarAtas) ctx.drawImage(gambarAtas, 0, 0, frame.w, frame.h);
  lukis(ctx, frame.atas);
  for (const k of stiker) {
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate((k.r * Math.PI) / 180);
    ctx.scale(k.balik ? -k.s : k.s, k.s);
    lukis(ctx, gambarStiker(k));
    ctx.restore();
  }
  ctx.restore();
}

export const lebarSlot = (s: Slot) => lebarAdegan(s.w, s.h);

export async function hurufSiap(isi: Pick<IsiStrip, "frame" | "stiker">, tambahan = "") {
  await muatHuruf(
    isi.frame.atas + isi.frame.bawah + (isi.stiker ?? []).map(gambarStiker).join("") + tambahan,
  );
}

export async function rakitStrip(isi: IsiStrip, skala: number) {
  await hurufSiap(isi, isi.prop ? isi.frame.slot.map(isi.prop).join("") : "");
  const [el, ctx] = kanvas(isi.frame.w * skala, isi.frame.h * skala);
  lukisStrip(ctx, isi, skala);
  return el;
}

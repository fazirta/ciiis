import type { Frame, GambarFrame } from "../frame";
import { NASKAH } from "../naskah";
import { fotoContoh, lebarAdegan, type OpsiAdegan } from "../seni/orang";
import { cariFilter, penyaring } from "./filter";
import { kanvas, lukis } from "./kanvas";
import { TENGAH, type FotoSiap, type IsiStrip } from "./strip";

const SKALA = 5;

export function potret(o: OpsiAdegan & { w: number; h: number }, filter = "asli"): FotoSiap {
  const [el, ctx] = kanvas(o.w * SKALA, o.h * SKALA);
  ctx.scale((o.h * SKALA) / 120, (o.h * SKALA) / 120);
  lukis(ctx, fotoContoh(o));
  const f = cariFilter(filter);
  const siap = (gambar: HTMLCanvasElement): FotoSiap => ({
    gambar,
    w: gambar.width,
    h: gambar.height,
    geser: TENGAH,
    cermin: false,
  });
  if (!f.resep) return siap(el);
  const [hasil, c] = kanvas(el.width, el.height);
  c.drawImage(penyaring()?.saring(el, el.width, el.height, f) ?? el, 0, 0);
  return siap(hasil);
}

export type SumberContoh = Pick<Frame, "naskah" | "latarContoh" | "filter">;

export function isiContoh(g: GambarFrame, f: SumberContoh): IsiStrip {
  const n = NASKAH[f.naskah];
  const jumlah = Math.max(...g.slot.map((s) => s.foto)) + 1;
  return {
    frame: g,
    foto: Array.from({ length: jumlah }, (_, i) => {
      const s = g.slot.find((x) => x.foto === i) ?? g.slot[0];
      return potret(
        {
          w: s.w,
          h: s.h,
          geng: n.geng,
          pose: n.adegan[i % 4].pose,
          bg: f.latarContoh[i % f.latarContoh.length],
        },
        f.filter,
      );
    }),
    prop: (s) => n.adegan[s.foto % 4].prop(lebarAdegan(s.w, s.h)),
  };
}

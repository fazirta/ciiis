import { KOTAK_SEBELAHAN } from "../frame";
import { SAMBUNG, type IdSambung } from "../naskah";
import type { Foto } from "../rancangan";
import { C } from "../seni/dasar";
import { potret } from "./contoh";
import { jadiBlob } from "./kanvas";
import { TENGAH } from "./strip";

export async function fotoPengganti(sambung: IdSambung, sisi: 0 | 1): Promise<Foto[]> {
  const { w, h } = KOTAK_SEBELAHAN;
  return Promise.all(
    SAMBUNG[sambung].adegan.map(async (a, i) => {
      const p = potret({
        w,
        h,
        geng: sisi ? "dimas" : "rani",
        pose: [a.pose(sisi ? -1 : 1, w, h)],
        bg: sisi ? C.biru : C.merah,
      });
      return {
        id: `pengganti-${sambung}-${sisi}-${i}`,
        blob: await jadiBlob(p.gambar as HTMLCanvasElement, "image/jpeg", 0.9),
        w: p.w,
        h: p.h,
        cermin: false,
        geser: TENGAH,
        adegan: { sambung, sisi, i },
      };
    }),
  );
}

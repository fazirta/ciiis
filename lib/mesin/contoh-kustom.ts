import { gambarKustom, type FrameKustom } from "../kustom";
import { C } from "../seni/dasar";
import { isiContoh } from "./contoh";
import { rakitStrip } from "./strip";

const SUMBER = { naskah: "nongkrong", latarContoh: [C.merah, C.biru, C.kuning, C.biru] } as const;

export async function gambarContohKustom(k: FrameKustom, skala: number, tanda = true) {
  const g = gambarKustom(k, tanda);
  const isi = isiContoh(g, SUMBER);
  return rakitStrip(
    {
      ...isi,
      prop: undefined,
      gambarBawah: k.latar ? await createImageBitmap(k.latar) : undefined,
      gambarAtas: k.hamparan ? await createImageBitmap(k.hamparan.gambar) : undefined,
    },
    skala * (200 / Math.min(g.w, 400)),
  );
}

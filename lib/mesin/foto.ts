import type { Foto } from "../rancangan";
import { penyaring, type Filter } from "./filter";
import { jadiBlob, kanvas } from "./kanvas";
import { TENGAH, type FotoSiap } from "./strip";

const SISI_MAKS = 1920;
const terurai = new Map<string, Promise<ImageBitmap>>();
const tersaring = new Map<string, HTMLCanvasElement>();

export function uraiFoto(f: Pick<Foto, "id" | "blob">) {
  let p = terurai.get(f.id);
  if (!p) {
    p = createImageBitmap(f.blob);
    terurai.set(f.id, p);
    p.catch(() => terurai.delete(f.id));
  }
  return p;
}

export function lupakanFoto(id: string) {
  terurai
    .get(id)
    ?.then((b) => b.close())
    .catch(() => {});
  terurai.delete(id);
  for (const k of tersaring.keys()) if (k.startsWith(`${id}|`)) tersaring.delete(k);
}

export function lupakanSemua(kecuali: readonly string[] = []) {
  for (const id of Array.from(terurai.keys())) if (!kecuali.includes(id)) lupakanFoto(id);
}

export async function siapkanFoto(f: Foto, filter: Filter, kuat: number, sisi: number): Promise<FotoSiap> {
  const dasar = { geser: f.geser, cermin: f.cermin };
  const kunci = `${f.id}|${filter.id}|${kuat}|${sisi}`;
  const ada = tersaring.get(kunci);
  if (ada) return { gambar: ada, w: ada.width, h: ada.height, ...dasar };
  const b = await uraiFoto(f);
  const skala = Math.min(1, sisi / Math.max(b.width, b.height));
  const [w, h] = [Math.round(b.width * skala), Math.round(b.height * skala)];
  const [el, ctx] = kanvas(w, h);
  const mesin = filter.resep ? penyaring() : null;
  ctx.drawImage(mesin ? mesin.saring(b, w, h, filter, kuat) : b, 0, 0, w, h);
  const simpanan = Array.from(tersaring.keys()).filter((k) => k.startsWith(`${f.id}|`));
  if (simpanan.length > 3) tersaring.delete(simpanan[0]);
  tersaring.set(kunci, el);
  return { gambar: el, w, h, ...dasar };
}

export async function fotoBaru(
  sumber: CanvasImageSource,
  w: number,
  h: number,
  cermin: boolean,
  adegan: Foto["adegan"],
): Promise<Foto> {
  const skala = Math.min(1, SISI_MAKS / Math.max(w, h));
  const [el, ctx] = kanvas(w * skala, h * skala);
  ctx.drawImage(sumber, 0, 0, el.width, el.height);
  const blob = await jadiBlob(el, "image/jpeg", 0.92);
  return { id: crypto.randomUUID(), blob, w: el.width, h: el.height, cermin, geser: TENGAH, adegan };
}

export async function fotoDariBerkas(berkas: Blob, adegan: Foto["adegan"]) {
  const url = URL.createObjectURL(berkas);
  try {
    const g = new Image();
    g.src = url;
    await g.decode();
    return await fotoBaru(g, g.naturalWidth, g.naturalHeight, false, adegan);
  } finally {
    URL.revokeObjectURL(url);
  }
}

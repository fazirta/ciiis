import type { IdSambung } from "./naskah";
import { minta, unggah } from "./minta";
import { jadiBlob, kanvas } from "./mesin/kanvas";
import { uraiFoto } from "./mesin/foto";
import type { Foto } from "./rancangan";
import { aksesDari, bongkar, kemas, kunciBaru } from "./sandi";
import type { TautanUnggah } from "./server/gudang";

export type Bagian = { nama: string; foto: Foto[] };
export type Sambungan = {
  habis: number;
  sambung: IdSambung | null;
  a: Bagian | null;
  b: Bagian | null;
};
type Kepala = { v: 1; nama: string; sambung: IdSambung; foto: Pick<Foto, "w" | "h" | "cermin" | "geser">[] };

const SISI = 1280;

async function ringkas(f: Foto): Promise<Foto> {
  const g = await uraiFoto(f);
  const skala = Math.min(1, SISI / Math.max(g.width, g.height));
  const [el, ctx] = kanvas(g.width * skala, g.height * skala);
  ctx.drawImage(g, 0, 0, el.width, el.height);
  return { ...f, blob: await jadiBlob(el, "image/jpeg", 0.86), w: el.width, h: el.height };
}

async function paket(kunci: string, sambung: IdSambung, { nama, foto }: Bagian) {
  const kecil = await Promise.all(foto.map(ringkas));
  const kepala: Kepala = {
    v: 1,
    nama,
    sambung,
    foto: kecil.map(({ w, h, cermin, geser }) => ({ w, h, cermin, geser })),
  };
  return kemas(
    kunci,
    kepala,
    kecil.map((f) => f.blob),
  );
}

async function ambilBagian(url: string, kunci: string, sisi: 0 | 1) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("Paket tidak terambil");
  const { kepala, berkas } = await bongkar<Kepala>(kunci, await r.arrayBuffer());
  const foto = kepala.foto.map((f, i): Foto => ({
    ...f,
    id: crypto.randomUUID(),
    blob: berkas[i],
    adegan: { sambung: kepala.sambung, sisi, i },
  }));
  return { sambung: kepala.sambung, bagian: { nama: kepala.nama, foto } };
}

export async function buatSambungan(sambung: IdSambung, bagian: Bagian, maju: (n: number) => void) {
  const kunci = kunciBaru();
  const isi = await paket(kunci, sambung, bagian);
  const r = await minta<{ kode: string; habis: number; unggah: TautanUnggah }>("POST", "/api/s", {
    isi: { akses: await aksesDari(kunci), ukuran: isi.size },
  });
  await unggah(r.unggah, isi, maju);
  return { kode: r.kode, kunci, habis: r.habis };
}

const kepala = async (kunci: string) => ({ "x-akses": await aksesDari(kunci) });
type Jawaban = { habis: number; a: string | null; b: string | null };

export const cekSambungan = async (kode: string, kunci: string) =>
  minta<Jawaban>("GET", `/api/s/${kode}`, { kepala: await kepala(kunci) });

export async function bacaSambungan(kode: string, kunci: string): Promise<Sambungan> {
  const r = await cekSambungan(kode, kunci);
  const [a, b] = await Promise.all([
    r.a ? ambilBagian(r.a, kunci, 0) : null,
    r.b ? ambilBagian(r.b, kunci, 1) : null,
  ]);
  return { habis: r.habis, sambung: (a ?? b)?.sambung ?? null, a: a?.bagian ?? null, b: b?.bagian ?? null };
}

export async function balasSambungan(
  kode: string,
  kunci: string,
  sambung: IdSambung,
  bagian: Bagian,
  maju: (n: number) => void,
) {
  const isi = await paket(kunci, sambung, bagian);
  const r = await minta<{ unggah: TautanUnggah }>("POST", `/api/s/${kode}`, {
    isi: { ukuran: isi.size },
    kepala: await kepala(kunci),
  });
  await unggah(r.unggah, isi, maju);
}

export const hapusSambungan = async (kode: string, kunci: string) =>
  minta("DELETE", `/api/s/${kode}`, { kepala: await kepala(kunci) });

export const selang = (a: readonly Foto[], b: readonly Foto[]) =>
  a.flatMap((f, i) => (b[i] ? [f, b[i]] : [f]));

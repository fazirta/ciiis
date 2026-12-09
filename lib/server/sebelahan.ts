import { z } from "zod";
import { gudangWajib, Tolak } from "./api";
import { kodeAcak, samaKah, sidik } from "./rahasia";

export const UMUR_SEBELAHAN = 24 * 3600 * 1000;
const MAKS_PAKET = 8 * 1024 * 1024;
const POLA_KODE = /^[a-z2-9]{10}$/;
const JENIS = "application/octet-stream";

const Info = z.object({ sidik: z.string(), dibuat: z.number(), habis: z.number() });
export const Akses = z.string().regex(/^[\w-]{43}$/);
export const Ukuran = z.number().int().min(200).max(MAKS_PAKET);

const HILANG = "Tautannya sudah tidak berlaku. Foto Sebelahan memang hilang sendiri setelah 24 jam.";

async function sapuLokal() {
  if (process.env.R2_BUCKET) return;
  const g = gudangWajib();
  const basi = (await g.daftar("s/")).filter((b) => b.diubah < Date.now() - UMUR_SEBELAHAN);
  await g.hapus(basi.map((b) => b.kunci));
}

export async function buatSebelahan(akses: string, ukuran: number) {
  const g = gudangWajib();
  await sapuLokal();
  const kode = kodeAcak(10);
  const dibuat = Date.now();
  const habis = dibuat + UMUR_SEBELAHAN;
  await g.taruh(
    `s/${kode}/info.json`,
    JSON.stringify({ sidik: sidik(akses), dibuat, habis }),
    "application/json",
  );
  return { kode, habis, unggah: await g.tautanUnggah(`s/${kode}/a`, JENIS, ukuran) };
}

export async function bukaSebelahan(kode: string, akses: string | null) {
  const g = gudangWajib();
  if (!POLA_KODE.test(kode)) throw new Tolak(404, HILANG);
  const teks = await g.baca(`s/${kode}/info.json`);
  if (!teks) throw new Tolak(404, HILANG);
  const info = Info.parse(JSON.parse(teks));
  if (info.habis < Date.now()) {
    await hapusSebelahan(kode);
    throw new Tolak(410, HILANG);
  }
  if (!akses || !samaKah(sidik(akses), info.sidik)) throw new Tolak(403, "Tautannya tidak lengkap.");
  return info;
}

export async function isiSebelahan(kode: string) {
  const g = gudangWajib();
  const ada = new Set((await g.daftar(`s/${kode}/`)).map((b) => b.kunci.slice(-2)));
  const url = (x: "a" | "b") => (ada.has(`/${x}`) ? g.tautanUnduh(`s/${kode}/${x}`) : null);
  return { a: await url("a"), b: await url("b") };
}

export const balasSebelahan = (kode: string, ukuran: number) =>
  gudangWajib().tautanUnggah(`s/${kode}/b`, JENIS, ukuran);

export async function hapusSebelahan(kode: string) {
  const g = gudangWajib();
  await g.hapus((await g.daftar(`s/${kode}/`)).map((b) => b.kunci));
}

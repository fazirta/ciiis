import { z } from "zod";
import { HARI_ACARA, MAKS_STRIP, MAKS_UCAPAN, type Acara, type StripAcara } from "../acara";
import { DAFTAR_FRAME, type IdFrame } from "../frame";
import { gudangWajib, Tolak } from "./api";
import { cap, kodeAcak, samaKah, sidik } from "./rahasia";

const MAKS_ACARA = 60;
const POLA_ID = /^[a-z2-9]{8}$/;
const POLA_STRIP = /^[a-z0-9]{17}$/;
const JPEG = "image/jpeg";
const SEHARI = 24 * 3600 * 1000;

const teks = (maks: number) =>
  z
    .string()
    .max(maks * 4)
    .transform((s) =>
      Array.from(s)
        .slice(0, maks)
        .join("")
        .replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === "\u200d" ? c : " "))
        .replace(/\s+/g, " ")
        .trim(),
    );
const idFrame = z.enum(DAFTAR_FRAME.map((f) => f.id) as [IdFrame, ...IdFrame[]]);

export const IsianAcara = z.object({
  nama: teks(40).pipe(z.string().min(1)),
  keterangan: teks(60),
  frame: idFrame,
  warna: teks(20),
  isian: z.record(z.string().max(20), teks(60)).refine((x) => Object.keys(x).length <= 12),
});
export const UbahAcara = IsianAcara.extend({ terbuka: z.boolean(), albumTamu: z.boolean() }).partial();
export const UnggahStrip = z.object({
  besar: z.number().int().min(1000).max(2_500_000),
  kecil: z.number().int().min(500).max(400_000),
});
export const CatatStrip = z.object({
  nama: teks(30),
  ucapan: teks(MAKS_UCAPAN),
  w: z.number().int().min(50).max(5000),
  h: z.number().int().min(50).max(5000),
});

type Simpanan = Acara & { sidik: string };
const infoDi = (id: string) => `h/${id}/info.json`;
const buang = ({ sidik: _, ...a }: Simpanan): Acara => a;

async function sapuLokal() {
  if (process.env.R2_BUCKET) return;
  const g = gudangWajib();
  const basi = (await g.daftar("h/")).filter((b) => b.diubah < Date.now() - HARI_ACARA * SEHARI);
  await g.hapus(basi.map((b) => b.kunci));
}

export async function buatAcara(isi: z.infer<typeof IsianAcara>) {
  const g = gudangWajib();
  await sapuLokal();
  const aktif = await g.daftar("hi/");
  const hidup = aktif.filter((b) => Number(b.kunci.split("~")[1]) > Date.now());
  if (hidup.length >= MAKS_ACARA)
    throw new Tolak(
      503,
      "Sedang banyak acara sekaligus dan penyimpanannya penuh. Coba beberapa hari lagi, ya.",
    );
  await g.hapus(aktif.filter((b) => !hidup.includes(b)).map((b) => b.kunci));
  const id = kodeAcak(8);
  const kunci = kodeAcak(24);
  const dibuat = Date.now();
  const habis = dibuat + HARI_ACARA * SEHARI;
  const a: Simpanan = { id, ...isi, terbuka: true, albumTamu: true, dibuat, habis, sidik: sidik(kunci) };
  await g.taruh(infoDi(id), JSON.stringify(a), "application/json");
  await g.taruh(`hi/${id}~${habis}`, "1", "text/plain");
  return { acara: buang(a), kunci };
}

async function ambil(id: string): Promise<Simpanan | null> {
  if (!POLA_ID.test(id)) return null;
  const isi = await gudangWajib().baca(infoDi(id));
  if (!isi) return null;
  const a = JSON.parse(isi) as Simpanan;
  return a.habis > Date.now() ? a : null;
}
const wajib = async (id: string) => {
  const a = await ambil(id);
  if (!a) throw new Tolak(404, "Acaranya tidak ada, atau albumnya sudah lewat 30 hari.");
  return a;
};
const pengelola = (a: Simpanan, kunci: string | null) => !!kunci && samaKah(sidik(kunci), a.sidik);

export async function bacaAcara(id: string): Promise<Acara | null> {
  const a = await ambil(id);
  return a && buang(a);
}
export async function acaraPengelola(id: string, kunci: string | null) {
  const a = await wajib(id);
  if (!pengelola(a, kunci)) throw new Tolak(403, "Tautan pengelolanya tidak cocok.");
  return a;
}

export async function ubahAcara(id: string, kunci: string | null, patch: z.infer<typeof UbahAcara>) {
  const a = { ...(await acaraPengelola(id, kunci)), ...patch };
  await gudangWajib().taruh(infoDi(id), JSON.stringify(a), "application/json");
  return buang(a);
}

export async function hapusAcara(id: string, kunci: string | null) {
  const a = await acaraPengelola(id, kunci);
  const g = gudangWajib();
  await g.hapus([...(await g.daftar(`h/${id}/`)).map((b) => b.kunci), `hi/${id}~${a.habis}`]);
}

type Catatan = z.infer<typeof CatatStrip> & { x?: 1 };
const sandi = (c: Catatan) => Buffer.from(JSON.stringify(c)).toString("base64url");
const urai = (kunci: string) => {
  const [id, isi] = kunci.slice(kunci.lastIndexOf("/") + 1).split("~");
  return { kunci, id, catatan: JSON.parse(Buffer.from(isi, "base64url").toString()) as Catatan };
};
const waktuDari = (id: string) => parseInt(id.slice(0, 9), 36);
const kunciTamu = (acara: string, strip: string) => cap("tamu", acara, strip);

async function catatanStrip(acara: string, strip = "") {
  return (await gudangWajib().daftar(`h/${acara}/c/${strip}`)).map((b) => urai(b.kunci));
}

export const kunciLayar = (id: string) => cap("layar", id);

export async function daftarStrip(id: string, kunci: string | null): Promise<StripAcara[]> {
  const a = await wajib(id);
  const tuan = pengelola(a, kunci);
  const layar = !!kunci && samaKah(kunci, kunciLayar(id));
  if (!tuan && !layar && !a.albumTamu)
    throw new Tolak(403, "Album acara ini cuma bisa dilihat tuan rumahnya.");
  const g = gudangWajib();
  const semua = (await catatanStrip(id)).filter((c) => tuan || !c.catatan.x);
  const jadi = await Promise.all(
    semua.map(async ({ id: strip, catatan: { x, ...c } }) => ({
      id: strip,
      waktu: waktuDari(strip),
      ...c,
      sembunyi: !!x,
      kecil: await g.tautanUnduh(`h/${id}/k/${strip}.jpg`),
      besar: await g.tautanUnduh(`h/${id}/b/${strip}.jpg`),
    })),
  );
  return jadi.sort((p, q) => q.waktu - p.waktu);
}

export async function terimaStrip(id: string, ukuran: z.infer<typeof UnggahStrip>) {
  const a = await wajib(id);
  if (!a.terbuka) throw new Tolak(403, "Album acara ini sudah ditutup tuan rumahnya.");
  if ((await catatanStrip(id)).length >= MAKS_STRIP)
    throw new Tolak(409, `Albumnya sudah penuh, isinya ${MAKS_STRIP} strip.`);
  const strip = Date.now().toString(36).padStart(9, "0") + kodeAcak(8);
  const g = gudangWajib();
  return {
    strip,
    kunci: kunciTamu(id, strip),
    besar: await g.tautanUnggah(`h/${id}/b/${strip}.jpg`, JPEG, ukuran.besar),
    kecil: await g.tautanUnggah(`h/${id}/k/${strip}.jpg`, JPEG, ukuran.kecil),
  };
}

const sahkan = (strip: string) => {
  if (!POLA_STRIP.test(strip)) throw new Tolak(404, "Stripnya tidak ada.");
};

export async function catatStrip(
  id: string,
  strip: string,
  kunci: string | null,
  catatan: z.infer<typeof CatatStrip>,
) {
  await wajib(id);
  sahkan(strip);
  if (!kunci || !samaKah(kunci, kunciTamu(id, strip))) throw new Tolak(403, "Kuncinya tidak cocok.");
  const g = gudangWajib();
  const [besar, kecil] = await Promise.all([
    g.daftar(`h/${id}/b/${strip}.jpg`),
    g.daftar(`h/${id}/k/${strip}.jpg`),
  ]);
  if (!besar.length || !kecil.length) throw new Tolak(409, "Fotonya belum sampai. Coba kirim lagi.");
  const lama = await catatanStrip(id, strip);
  await g.taruh(`h/${id}/c/${strip}~${sandi(catatan)}`, "1", "text/plain");
  await g.hapus(lama.map((l) => l.kunci).filter((k) => !k.endsWith(`~${sandi(catatan)}`)));
}

export async function sembunyikanStrip(id: string, strip: string, kunci: string | null, sembunyi: boolean) {
  await acaraPengelola(id, kunci);
  sahkan(strip);
  const g = gudangWajib();
  for (const l of await catatanStrip(id, strip)) {
    const { x: _, ...c } = l.catatan;
    const baru = `h/${id}/c/${strip}~${sandi(sembunyi ? { ...c, x: 1 } : c)}`;
    if (baru === l.kunci) continue;
    await g.taruh(baru, "1", "text/plain");
    await g.hapus([l.kunci]);
  }
}

export async function hapusStrip(id: string, strip: string, kunci: string | null) {
  const a = await wajib(id);
  sahkan(strip);
  const boleh = pengelola(a, kunci) || (!!kunci && samaKah(kunci, kunciTamu(id, strip)));
  if (!boleh) throw new Tolak(403, "Kamu tidak bisa menghapus strip ini.");
  const catatan = await catatanStrip(id, strip);
  await gudangWajib().hapus([
    ...catatan.map((c) => c.kunci),
    `h/${id}/b/${strip}.jpg`,
    `h/${id}/k/${strip}.jpg`,
  ]);
}

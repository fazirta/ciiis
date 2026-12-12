import type { Acara, IsianAcara, StripAcara } from "./acara";
import { minta, unggah } from "./minta";
import { jadiBlob } from "./mesin/kanvas";
import { gambarKecil } from "./mesin/keluaran";
import { gambarFrame, type Rancangan } from "./rancangan";
import type { TautanUnggah } from "./server/gudang";

const buka = (kunci?: string) => (kunci ? { kepala: { "x-kunci": kunci } } : {});

export const buatAcara = (isi: IsianAcara) =>
  minta<{ acara: Acara; kunci: string }>("POST", "/api/h", { isi });
export const ambilAcara = (id: string, kunci: string) =>
  minta<{ acara: Acara; layar: string }>("GET", `/api/h/${id}`, buka(kunci));
export const ubahAcara = (
  id: string,
  kunci: string,
  isi: Partial<IsianAcara & Pick<Acara, "terbuka" | "albumTamu">>,
) => minta<Acara>("PATCH", `/api/h/${id}`, { isi, ...buka(kunci) });
export const hapusAcara = (id: string, kunci: string) => minta("DELETE", `/api/h/${id}`, buka(kunci));

export const ambilAlbum = (id: string, kunci?: string) =>
  minta<StripAcara[]>("GET", `/api/h/${id}/foto`, buka(kunci));
export const sembunyikanStrip = (id: string, strip: string, kunci: string, sembunyi: boolean) =>
  minta("PATCH", `/api/h/${id}/foto/${strip}`, { isi: { sembunyi }, ...buka(kunci) });
export const hapusStrip = (id: string, strip: string, kunci: string) =>
  minta("DELETE", `/api/h/${id}/foto/${strip}`, buka(kunci));

const jpeg = async (r: Rancangan, panjang: number, mutu: number) => {
  const g = gambarFrame(r);
  const lebar = Math.round((g.w * panjang) / Math.max(g.w, g.h));
  return jadiBlob(await gambarKecil(r, 1600, lebar), "image/jpeg", mutu);
};

type Terima = { strip: string; kunci: string; besar: TautanUnggah; kecil: TautanUnggah };
export async function kirimStrip(
  id: string,
  r: Rancangan,
  pesan: { nama: string; ucapan: string },
  maju: (n: number) => void,
) {
  const [besar, kecil] = [await jpeg(r, 2400, 0.86), await jpeg(r, 660, 0.8)];
  const t = await minta<Terima>("POST", `/api/h/${id}/foto`, {
    isi: { besar: besar.size, kecil: kecil.size },
  });
  await unggah(t.kecil, kecil);
  await unggah(t.besar, besar, maju);
  const g = gambarFrame(r);
  await minta("PUT", `/api/h/${id}/foto/${t.strip}`, {
    isi: { ...pesan, w: Math.round(g.w), h: Math.round(g.h) },
    ...buka(t.kunci),
  });
  catatKiriman({ acara: id, strip: t.strip, kunci: t.kunci });
  return t.strip;
}

export type Kiriman = { acara: string; strip: string; kunci: string };
const LACI = "ciiis-kiriman";
const bacaKiriman = (): Kiriman[] => {
  try {
    return JSON.parse(localStorage.getItem(LACI) ?? "[]") as Kiriman[];
  } catch {
    return [];
  }
};
const tulisKiriman = (k: Kiriman[]) => {
  try {
    localStorage.setItem(LACI, JSON.stringify(k.slice(-60)));
  } catch {}
};
const catatKiriman = (k: Kiriman) => tulisKiriman([...bacaKiriman(), k]);
export const kirimanKu = (acara: string) => bacaKiriman().filter((k) => k.acara === acara);
export async function tarikKiriman(k: Kiriman) {
  await hapusStrip(k.acara, k.strip, k.kunci);
  tulisKiriman(bacaKiriman().filter((x) => x.strip !== k.strip));
}

const aman = (s: string) => s.replace(/[^\p{L}\p{N} _-]/gu, "").trim();
export const namaBerkas = (s: Pick<StripAcara, "nama" | "waktu">) =>
  [new Date(s.waktu).toLocaleString("sv-SE").slice(0, 16).replace(" ", "_").replace(":", "."), aman(s.nama)]
    .filter(Boolean)
    .join(" ");

export async function ambilGambar(s: StripAcara) {
  const r = await fetch(s.besar);
  if (!r.ok) throw new Error("Gambar tidak terambil");
  return new File([await r.blob()], `${namaBerkas(s)}.jpg`, { type: "image/jpeg" });
}

export async function unduhSemua(strip: readonly StripAcara[], maju: (n: number) => void) {
  const { downloadZip } = await import("client-zip");
  const ucapan = strip
    .filter((s) => s.ucapan)
    .map((s) => `${s.nama || "Tanpa nama"}\n${s.ucapan}\n`)
    .join("\n");
  async function* isi() {
    for (const [i, s] of strip.entries()) {
      const f = await ambilGambar(s);
      yield { name: `${String(strip.length - i).padStart(3, "0")} ${f.name}`, input: f };
      maju((i + 1) / strip.length);
    }
    if (ucapan) yield { name: "ucapan.txt", input: ucapan };
  }
  return downloadZip(isi()).blob();
}

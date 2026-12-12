import { FRAME, type IdFrame, type Warna } from "./frame";

export const MAKS_STRIP = 200;
export const MAKS_UCAPAN = 140;
export const HARI_ACARA = 30;

export type Acara = {
  id: string;
  nama: string;
  keterangan: string;
  frame: IdFrame;
  warna: string;
  isian: Record<string, string>;
  terbuka: boolean;
  albumTamu: boolean;
  dibuat: number;
  habis: number;
};
export type IsianAcara = Pick<Acara, "nama" | "keterangan" | "frame" | "warna" | "isian">;

export type StripAcara = {
  id: string;
  waktu: number;
  nama: string;
  ucapan: string;
  w: number;
  h: number;
  sembunyi: boolean;
  kecil: string;
  besar: string;
};

type Tempat = { nama?: string; keterangan?: string };
const TEMPAT = {
  hajatan: { nama: "nama", keterangan: "waktu" },
  ultah: { nama: "nama" },
  wisuda: { nama: "nama" },
  bukber: { nama: "kaki1", keterangan: "kaki2" },
  lebaran: { nama: "keluarga" },
  merdeka: { nama: "juara" },
  imlek: { nama: "bawah" },
  polos: { nama: "bawah" },
  konser: { nama: "judul" },
  koran: { nama: "isi" },
  spanduk: { nama: "cabang" },
  struk: { nama: "kasir" },
  kaleng: { nama: "isi" },
  mudik: { nama: "ke" },
  rapor: { nama: "catatan" },
  pasfoto: { nama: "bawah" },
} as const satisfies Partial<Record<IdFrame, Tempat>>;

export const FRAME_ACARA = Object.keys(TEMPAT) as (keyof typeof TEMPAT)[];

export function isianDariAcara(id: IdFrame, nama: string, keterangan: string): Record<string, string> {
  const t: Tempat = id in TEMPAT ? TEMPAT[id as keyof typeof TEMPAT] : {};
  const hasil: Record<string, string> = {};
  for (const f of FRAME[id].isian) {
    const isi = f.id === t.nama ? nama : f.id === t.keterangan ? keterangan : "";
    if (!isi.trim()) continue;
    hasil[f.id] = (f.awal === f.awal.toUpperCase() ? isi.toUpperCase() : isi).slice(0, f.maks);
  }
  return hasil;
}

export function warnaAcara(a: Pick<Acara, "frame" | "warna">): Warna {
  const f = FRAME[a.frame];
  return f.warna.find((w) => w.id === a.warna) ?? f.warna[0];
}

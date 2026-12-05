import { FRAME, cariFrame, isianAwal, type GambarFrame, type IdFrame, type Slot, type Warna } from "./frame";
import { gambarKustom, jumlahKustom, type FrameKustom } from "./kustom";
import { NASKAH, type IdNaskah } from "./naskah";
import { cariFilter, type IdFilter } from "./mesin/filter";
import type { Geser } from "./mesin/strip";
import type { Stiker } from "./seni/stiker";
import { lebarAdegan } from "./seni/orang";

export type Klip = { w: number; h: number; gambar: Blob[] };

export type Foto = {
  id: string;
  blob: Blob;
  w: number;
  h: number;
  cermin: boolean;
  geser: Geser;
  adegan: { naskah: IdNaskah; i: number } | null;
  klip?: Klip;
};

export type Rancangan = {
  frame: IdFrame | "kustom";
  kustom: FrameKustom | null;
  warna: Partial<Record<IdFrame, string>>;
  isian: Partial<Record<IdFrame, Record<string, string>>>;
  naskah: IdNaskah | null;
  adegan: boolean;
  filter: IdFilter | null;
  kuat: number;
  stiker: Stiker[];
  tanda: boolean;
  tanggal: string;
  foto: Foto[];
};

export const rancanganAwal = (tanggal: string): Rancangan => ({
  frame: "polos",
  kustom: null,
  warna: {},
  isian: {},
  naskah: "pasfoto",
  adegan: true,
  filter: null,
  kuat: 1,
  stiker: [],
  tanda: true,
  tanggal,
  foto: [],
});

export function warnaFrame(r: Pick<Rancangan, "warna">, id: IdFrame): Warna {
  const f = FRAME[id];
  return f.warna.find((w) => w.id === r.warna[id]) ?? f.warna[0];
}
export const isianFrame = (r: Pick<Rancangan, "isian" | "tanggal">, id: IdFrame) => ({
  ...isianAwal(FRAME[id], r.tanggal),
  ...r.isian[id],
});

type Bentuk = Pick<Rancangan, "frame" | "kustom" | "warna" | "isian" | "tanda" | "tanggal">;
export function gambarFrame(r: Bentuk): GambarFrame {
  if (r.frame === "kustom" && r.kustom) return gambarKustom(r.kustom, r.tanda);
  const id = r.frame === "kustom" ? "polos" : r.frame;
  return FRAME[id].buat(warnaFrame(r, id), isianFrame(r, id), { tanda: r.tanda });
}

export const jumlahFoto = (r: Pick<Rancangan, "frame" | "kustom">) =>
  r.frame === "kustom" ? (r.kustom ? Math.min(6, jumlahKustom(r.kustom)) : 4) : FRAME[r.frame].jumlah;

export const filterAktif = (r: Pick<Rancangan, "frame" | "filter">) =>
  cariFilter(r.filter ?? (r.frame === "kustom" ? "asli" : (cariFrame(r.frame)?.filter ?? "asli")));

export function propSlot(r: Pick<Rancangan, "adegan" | "foto">, s: Slot) {
  const f = r.foto.length ? r.foto[s.foto % r.foto.length] : null;
  if (!r.adegan || !f?.adegan) return "";
  return NASKAH[f.adegan.naskah].adegan[f.adegan.i].prop(lebarAdegan(s.w, s.h));
}

export const rasioFoto = (r: Bentuk) => {
  const s = gambarFrame(r).slot[0];
  return s.w / s.h;
};

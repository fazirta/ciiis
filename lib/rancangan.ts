import { FRAME, cariFrame, isianAwal, type GambarFrame, type IdFrame, type Slot, type Warna } from "./frame";
import { gambarKustom, jumlahKustom, type FrameKustom } from "./kustom";
import { NASKAH, SAMBUNG, type IdNaskah, type IdSambung } from "./naskah";
import { cariFilter, type IdFilter } from "./mesin/filter";
import type { Geser } from "./mesin/strip";
import type { Stiker } from "./seni/stiker";
import { lebarAdegan } from "./seni/orang";

export type Klip = { w: number; h: number; gambar: Blob[] };

export type AdeganFoto = { naskah: IdNaskah; i: number } | { sambung: IdSambung; sisi: 0 | 1; i: number };

export type Foto = {
  id: string;
  blob: Blob;
  w: number;
  h: number;
  cermin: boolean;
  geser: Geser;
  adegan: AdeganFoto | null;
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
  acara: { id: string; nama: string } | null;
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
  acara: null,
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

export const MAKS_JEPRET = 4;
export const perluFoto = (r: Pick<Rancangan, "frame" | "kustom" | "acara">) =>
  r.acara ? Math.min(MAKS_JEPRET, jumlahFoto(r)) : MAKS_JEPRET;
export const bersambung = (r: Pick<Rancangan, "frame">) => r.frame === "sebelahan";

export const filterAktif = (r: Pick<Rancangan, "frame" | "filter">) =>
  cariFilter(r.filter ?? (r.frame === "kustom" ? "asli" : (cariFrame(r.frame)?.filter ?? "asli")));

export function propSlot(r: Pick<Rancangan, "adegan" | "foto">, s: Slot) {
  const f = r.foto.length ? r.foto[s.foto % r.foto.length] : null;
  if (!r.adegan || !f?.adegan) return "";
  const W = lebarAdegan(s.w, s.h);
  const a = f.adegan;
  if ("naskah" in a) return NASKAH[a.naskah].adegan[a.i].prop(W);
  return `<g transform="translate(${a.sisi ? 0 : W} 0)">${SAMBUNG[a.sambung].adegan[a.i].prop(W * 2)}</g>`;
}

export function arahanFoto(f: Pick<Foto, "adegan">) {
  const a = f.adegan;
  if (!a) return "";
  return "naskah" in a ? NASKAH[a.naskah].adegan[a.i].arahan : SAMBUNG[a.sambung].adegan[a.i].arahan[a.sisi];
}

export const rasioFoto = (r: Bentuk) => {
  const s = gambarFrame(r).slot[0];
  return s.w / s.h;
};

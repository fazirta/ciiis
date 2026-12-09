import type { IdFrame } from "./frame";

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

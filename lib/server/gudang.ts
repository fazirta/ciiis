import { lokal } from "./gudang-lokal";
import { r2 } from "./gudang-r2";

export type Berkas = { kunci: string; ukuran: number; diubah: number };
export type TautanUnggah = { url: string; kepala: Record<string, string> };
export type Gudang = {
  taruh: (kunci: string, isi: string, jenis: string) => Promise<void>;
  baca: (kunci: string) => Promise<string | null>;
  daftar: (awalan: string) => Promise<Berkas[]>;
  hapus: (kunci: readonly string[]) => Promise<void>;
  tautanUnggah: (kunci: string, jenis: string, ukuran: number) => Promise<TautanUnggah>;
  tautanUnduh: (kunci: string) => Promise<string>;
};

export const UMUR_TAUTAN = 2 * 3600;

const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, VERCEL } = process.env;

export const gudang: Gudang | null =
  R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET
    ? r2({
        akun: R2_ACCOUNT_ID,
        ember: R2_BUCKET,
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      })
    : VERCEL
      ? null
      : lokal;

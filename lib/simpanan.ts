import { clear, createStore, del, entries, get, set, type UseStore } from "idb-keyval";
import type { FrameKustom } from "./kustom";
import type { Rancangan } from "./rancangan";

const laci = new Map<string, UseStore>();
const buka = (nama: string) => {
  let s = laci.get(nama);
  if (!s) {
    s = createStore(`ciiis-${nama}`, nama);
    laci.set(nama, s);
  }
  return s;
};
const coba = async <T>(f: () => Promise<T>, gagal: T): Promise<T> => {
  try {
    return await f();
  } catch {
    return gagal;
  }
};

export type SesiTersimpan = { id: string; dibuat: number; rancangan: Rancangan };
export const bacaSesi = () => coba(() => get<SesiTersimpan>("terakhir", buka("sesi")), undefined);
export const tulisSesi = (s: SesiTersimpan) =>
  coba(() => set("terakhir", s, buka("sesi")).then(() => true), false);
export const hapusSesi = () => coba(() => del("terakhir", buka("sesi")), undefined);

export type Riwayat = { id: string; dibuat: number; judul: string; gambar: Blob; w: number; h: number };
const MAKS_RIWAYAT = 40;

export async function simpanRiwayat(r: Riwayat, isi: Rancangan) {
  return coba(async () => {
    await set(r.id, isi, buka("riwayat-isi"));
    await set(r.id, r, buka("riwayat"));
    const semua = await daftarRiwayat();
    await Promise.all(semua.slice(MAKS_RIWAYAT).map((x) => hapusRiwayat(x.id)));
    navigator.storage?.persist?.().catch(() => {});
    return true;
  }, false);
}
export const daftarRiwayat = () =>
  coba(
    async () =>
      (await entries<string, Riwayat>(buka("riwayat"))).map(([, v]) => v).sort((a, b) => b.dibuat - a.dibuat),
    [] as Riwayat[],
  );
export const isiRiwayat = (id: string) => coba(() => get<Rancangan>(id, buka("riwayat-isi")), undefined);
export const hapusRiwayat = (id: string) =>
  coba(async () => {
    await Promise.all([del(id, buka("riwayat")), del(id, buka("riwayat-isi"))]);
  }, undefined);
export const kosongkanRiwayat = () =>
  coba(async () => {
    await Promise.all([clear(buka("riwayat")), clear(buka("riwayat-isi"))]);
  }, undefined);

export const daftarKustom = () =>
  coba(
    async () =>
      (await entries<string, FrameKustom>(buka("frame")))
        .map(([, v]) => v)
        .sort((a, b) => b.dibuat - a.dibuat),
    [] as FrameKustom[],
  );
export const simpanKustom = (k: FrameKustom) =>
  coba(() => set(k.id, k, buka("frame")).then(() => true), false);
export const hapusKustom = (id: string) => coba(() => del(id, buka("frame")), undefined);

export type TautanSimpan = {
  kunci: string;
  jenis: "sebelahan" | "hajatan";
  nama: string;
  alamat: string;
  dibuat: number;
  habis: number;
};
export const simpanTautan = (t: TautanSimpan) =>
  coba(() => set(t.kunci, t, buka("tautan")).then(() => true), false);
export const daftarTautan = () =>
  coba(async () => {
    const semua = (await entries<string, TautanSimpan>(buka("tautan"))).map(([, v]) => v);
    const basi = semua.filter((t) => t.habis < Date.now());
    await Promise.all(basi.map((t) => del(t.kunci, buka("tautan"))));
    return semua.filter((t) => t.habis >= Date.now()).sort((a, b) => b.dibuat - a.dibuat);
  }, [] as TautanSimpan[]);
export const hapusTautan = (kunci: string) => coba(() => del(kunci, buka("tautan")), undefined);

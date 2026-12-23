"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Kolom } from "@/components/ui/isian";
import { kabari } from "@/components/ui/kabar";
import { Lembar } from "@/components/ui/lembar";
import { Tautan, Tombol } from "@/components/ui/tombol";
import { MAKS_UCAPAN } from "@/lib/acara";
import { kirimStrip } from "@/lib/hajatan";
import { pesanGalat } from "@/lib/minta";
import type { Rancangan } from "@/lib/rancangan";

export function KirimAlbum({
  rancangan: r,
  tutup,
  simpan,
}: {
  rancangan: Rancangan & { acara: NonNullable<Rancangan["acara"]> };
  tutup: () => void;
  simpan: () => void;
}) {
  const id = useId();
  const [nama, setNama] = useState("");
  const [ucapan, setUcapan] = useState("");
  const [maju, setMaju] = useState<number | null>(null);
  const [sudah, setSudah] = useState(false);
  const { acara } = r;

  const kirim = async () => {
    setMaju(0);
    try {
      await kirimStrip(acara.id, r, { nama, ucapan }, setMaju);
      setSudah(true);
    } catch (e) {
      kabari(pesanGalat(e));
    } finally {
      setMaju(null);
    }
  };

  if (sudah)
    return (
      <Lembar buka tutup={tutup} judul="Udah masuk album!">
        <p className="text-arang">
          Kalau mau dihapus, buka lagi halaman acara ini dari HP yang sama, klik foto kamu, lalu pilih Hapus
          dari album.
        </p>
        <div className="mt-6 grid gap-2.5">
          <Tombol ragam="kuning" ukuran="besar" onClick={simpan}>
            Simpan ke HP juga
          </Tombol>
          <Tautan href={`/h/${acara.id}#album`} ragam="garis" ukuran="besar">
            Lihat album
          </Tautan>
        </div>
      </Lembar>
    );

  return (
    <Lembar buka tutup={tutup} judul={`Kirim ke album ${acara.nama}`}>
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void kirim();
        }}
      >
        <Kolom
          label="Nama kamu"
          placeholder="Boleh dikosongkan"
          value={nama}
          maxLength={30}
          autoComplete="nickname"
          onChange={(e) => setNama(e.target.value)}
        />
        <div className="grid gap-1.5">
          <label htmlFor={id} className="flex justify-between text-[15px] font-bold">
            Ucapan
            <span className="font-semibold text-arang tabular-nums">
              {MAKS_UCAPAN - Array.from(ucapan).length}
            </span>
          </label>
          <textarea
            id={id}
            rows={3}
            value={ucapan}
            maxLength={MAKS_UCAPAN}
            placeholder="Tulis ucapan buat yang punya acara"
            onChange={(e) => setUcapan(e.target.value)}
            className="w-full resize-none rounded-md border-2 border-perak px-4 py-3 text-base leading-snug font-semibold outline-none placeholder:font-medium placeholder:text-arang/60 focus:border-tinta focus:shadow-none"
          />
        </div>
        <p className="text-[15px] leading-snug text-arang">
          Foto dan ucapan kamu bisa dilihat yang punya acara dan tamu lain, juga tampil di layar acara.
          Disimpan di server di luar Indonesia selama 30 hari.{" "}
          <Link href="/privasi" target="_blank" className="font-bold text-tinta underline underline-offset-4">
            Selengkapnya
          </Link>
        </p>
        <Tombol type="submit" ragam="kuning" ukuran="besar" sibuk={maju !== null}>
          {maju === null ? "Setuju, kirim ke album" : `Mengirim ${Math.round(maju * 100)}%`}
        </Tombol>
        <Tombol ragam="polos" onClick={simpan}>
          Nggak usah, simpan di HP aja
        </Tombol>
      </form>
    </Lembar>
  );
}

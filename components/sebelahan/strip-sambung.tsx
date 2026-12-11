"use client";

import { useEffect, useMemo, useState } from "react";
import { Pratinjau } from "@/components/editor/pratinjau";
import type { IdSambung } from "@/lib/naskah";
import { fotoPengganti } from "@/lib/mesin/kosong";
import { rancanganAwal, type Foto, type Rancangan } from "@/lib/rancangan";
import { selang, type Bagian } from "@/lib/sebelahan";

export const rancanganSambung = (a: Bagian, b: Bagian, tanggal: string): Rancangan => ({
  ...rancanganAwal(tanggal),
  frame: "sebelahan",
  naskah: null,
  isian: { sebelahan: { kiri: a.nama || "Kamu", kanan: b.nama || "Dia" } },
  foto: selang(a.foto, b.foto),
});

export function StripSambung({
  sambung,
  a,
  b,
  tanggal,
  mencetak,
  className,
}: {
  sambung: IdSambung;
  a: Bagian | null;
  b: Bagian | null;
  tanggal: string;
  mencetak?: boolean;
  className?: string;
}) {
  const [ganti, setGanti] = useState<Foto[]>();
  const kosong = !a ? 0 : !b ? 1 : null;
  useEffect(() => {
    if (kosong === null) return;
    let batal = false;
    void fotoPengganti(sambung, kosong).then((f) => !batal && setGanti(f));
    return () => {
      batal = true;
    };
  }, [kosong, sambung]);
  const r = useMemo(() => {
    const isi = (x: Bagian | null, nama: string) => x ?? (ganti ? { nama, foto: ganti } : null);
    const [kiri, kanan] = [isi(a, "Kamu"), isi(b, "Dia")];
    return kiri && kanan ? rancanganSambung(kiri, kanan, tanggal) : null;
  }, [a, b, ganti, tanggal]);
  if (!r) return <div className={className} />;
  return <Pratinjau rancangan={r} className={className} mencetak={mencetak} />;
}

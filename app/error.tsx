"use client";

import { Halangan } from "@/components/situs/halangan";
import { Tautan, Tombol } from "@/components/ui/tombol";

export default function Galat({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Halangan judul="Waduh, macet." isi="Ada yang salah waktu membuka halaman ini. Fotomu di HP tetap aman.">
      <Tombol ukuran="besar" onClick={() => retry()}>
        Coba lagi
      </Tombol>
      <Tautan href="/riwayat" ragam="garis" ukuran="besar">
        Buka Fotoku
      </Tautan>
    </Halangan>
  );
}

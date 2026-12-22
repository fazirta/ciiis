"use client";

import { Halangan } from "@/components/situs/halangan";
import { Tautan, Tombol } from "@/components/ui/tombol";

export default function Galat({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Halangan judul="Yah, ada yang error" isi="Halaman ini gagal dimuat, tapi foto di HP kamu aman.">
      <Tombol ukuran="besar" onClick={() => retry()}>
        Coba lagi
      </Tombol>
      <Tautan href="/riwayat" ragam="garis" ukuran="besar">
        Buka Fotoku
      </Tautan>
    </Halangan>
  );
}

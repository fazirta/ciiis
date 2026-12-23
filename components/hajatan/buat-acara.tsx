"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/gambar";
import { buatAcara } from "@/lib/hajatan";
import { simpanTautan } from "@/lib/simpanan";
import { FormulirAcara } from "./formulir";

export function BuatAcara() {
  const router = useRouter();
  return (
    <FormulirAcara
      kepala={
        <>
          <Link href="/hajatan" aria-label="Kembali ke halaman Hajatan" className="inline-block rounded-sm">
            <Logo className="h-9 md:h-11" />
          </Link>
          <h1 className="mt-7 mb-7 text-[14vw] md:mt-12 md:mb-9 md:text-[min(6.4vw,92px)]">
            Mau bikin acara apa?
          </h1>
        </>
      }
      awal={{ nama: "", keterangan: "", frame: "hajatan", warna: "gading", isian: {} }}
      tombol="Buat acara"
      kirim={async (d) => {
        const { acara, kunci } = await buatAcara(d);
        const alamat = `/h/${acara.id}/kelola#${kunci}`;
        await simpanTautan({
          kunci: acara.id,
          jenis: "hajatan",
          nama: acara.nama,
          alamat,
          dibuat: acara.dibuat,
          habis: acara.habis,
        });
        router.push(alamat);
      }}
    />
  );
}

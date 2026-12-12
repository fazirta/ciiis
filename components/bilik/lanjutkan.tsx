"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FotoKecil } from "@/components/foto-kecil";
import { AmbilGaleri } from "@/components/kamera/ambil-galeri";
import { Tautan, Tombol } from "@/components/ui/tombol";
import { MAKS_JEPRET, perluFoto } from "@/lib/rancangan";
import { useSesi } from "@/lib/sesi";

export function Lanjutkan() {
  const pulihkan = useSesi((s) => s.pulihkan);
  const mulaiBaru = useSesi((s) => s.mulaiBaru);
  const r = useSesi((s) => s.rancangan);
  const { foto } = r;
  useEffect(() => void pulihkan(), [pulihkan]);
  if (!foto.length) return null;
  return (
    <div className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-lg bg-abu p-4 md:p-5">
      <div className="flex gap-1.5">
        {foto.slice(0, 4).map((f, i) => (
          <span key={f.id} className="block h-13 w-16 overflow-hidden bg-perak">
            <FotoKecil foto={f} alt={`Foto ${i + 1}`} />
          </span>
        ))}
      </div>
      <p className="min-w-50 flex-1 font-bold">Foto yang terakhir masih ada di HP ini.</p>
      <div className="flex gap-2">
        <Tautan href={foto.length < perluFoto(r) ? "/foto/kamera" : "/foto/hasil"} ukuran="kecil">
          Lanjutkan
        </Tautan>
        <Tombol ragam="polos" ukuran="kecil" onClick={() => mulaiBaru()}>
          Buang
        </Tombol>
      </div>
    </div>
  );
}

export function DariGaleri() {
  const router = useRouter();
  return (
    <AmbilGaleri
      maks={MAKS_JEPRET}
      ragam="garis"
      ukuran="besar"
      hasil={(foto) => {
        const s = useSesi.getState();
        s.mulaiBaru({ foto, naskah: null, frame: "polos" });
        router.push("/foto/hasil?baru");
      }}
    >
      Pilih dari galeri
    </AmbilGaleri>
  );
}

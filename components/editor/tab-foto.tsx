"use client";

import { ArrowLeft, ArrowRight, Camera, FlipHorizontal2, ImagePlus } from "lucide-react";
import { FotoKecil } from "@/components/foto-kecil";
import { AmbilGaleri } from "@/components/kamera/ambil-galeri";
import { Geseran } from "@/components/ui/isian";
import { kelasTombol, Tautan, Tombol } from "@/components/ui/tombol";
import { cn } from "@/lib/kelas";
import { bersambung, jumlahFoto } from "@/lib/rancangan";
import { useSesi } from "@/lib/sesi";

export function TabFoto({ pilih, setPilih }: { pilih: number; setPilih: (i: number) => void }) {
  const r = useSesi((s) => s.rancangan);
  const { ubah, ubahFoto } = useSesi.getState();
  const f = r.foto[pilih];
  const pakai = jumlahFoto(r);
  const sambung = bersambung(r);
  const tukar = (ke: number) => {
    const foto = r.foto.slice();
    [foto[pilih], foto[ke]] = [foto[ke], foto[pilih]];
    ubah({ foto });
    setPilih(ke);
  };
  if (!f) return null;
  return (
    <div className="grid gap-1.5 md:gap-5">
      <div className="flex items-end gap-2">
        {r.foto.map((x, i) => (
          <button
            key={x.id}
            type="button"
            aria-label={`Foto ${i + 1}${i >= pakai ? ", cadangan" : ""}`}
            aria-pressed={i === pilih}
            onClick={() => setPilih(i)}
            className="min-w-0 flex-1 rounded-sm"
          >
            <span
              className={cn(
                "block aspect-4/3 overflow-hidden border-4",
                i === pilih ? "border-kuning" : "border-transparent",
                i >= pakai && "opacity-45",
              )}
            >
              <FotoKecil foto={x} alt="" />
            </span>
            <span className="mt-0.5 block text-center text-xs font-semibold text-arang">
              {i >= pakai ? "Cadangan" : `Foto ${i + 1}`}
            </span>
          </button>
        ))}
      </div>
      <Geseran
        label="Zoom"
        nilai={f.geser.s}
        min={1}
        max={3}
        langkah={0.01}
        ubah={(s) => ubahFoto(f.id, { geser: { ...f.geser, s } }, `besar-${f.id}`)}
        teks={`${f.geser.s.toFixed(1)} kali`}
      />
      <div className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        {sambung ? null : (
          <Tautan href={`/foto/kamera?ulang=${pilih}`} ragam="redup" ukuran="kecil">
            <Camera />
            Foto ulang
          </Tautan>
        )}
        <AmbilGaleri
          maks={1}
          ragam="redup"
          ukuran="kecil"
          adegan={() => f.adegan}
          hasil={([baru]) => ubah({ foto: r.foto.map((x, i) => (i === pilih ? baru : x)) })}
        >
          <ImagePlus />
          Ganti
        </AmbilGaleri>
        <Tombol ragam="redup" ukuran="kecil" onClick={() => ubahFoto(f.id, { cermin: !f.cermin })}>
          <FlipHorizontal2 />
          Mirror
        </Tombol>
        {sambung ? null : (
          <>
            <button
              type="button"
              aria-label="Pindah ke depan"
              disabled={pilih === 0}
              onClick={() => tukar(pilih - 1)}
              className={kelasTombol({ ragam: "redup", ukuran: "kecil" }, "px-3")}
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              aria-label="Pindah ke belakang"
              disabled={pilih >= r.foto.length - 1}
              onClick={() => tukar(pilih + 1)}
              className={kelasTombol({ ragam: "redup", ukuran: "kecil" }, "px-3")}
            >
              <ArrowRight />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

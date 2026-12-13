"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FotoKecil } from "@/components/foto-kecil";
import { AdeganSvg } from "@/components/gambar";
import { LayarKamera } from "@/components/kamera/layar-kamera";
import { Kolom } from "@/components/ui/isian";
import { kabari } from "@/components/ui/kabar";
import { Tombol } from "@/components/ui/tombol";
import { KOTAK_SEBELAHAN, tanggalPanjang } from "@/lib/frame";
import { pesanGalat } from "@/lib/minta";
import { SAMBUNG, type IdSambung } from "@/lib/naskah";
import type { Foto } from "@/lib/rancangan";
import type { Bagian } from "@/lib/sebelahan";
import { C } from "@/lib/seni/dasar";
import { lebarAdegan } from "@/lib/seni/orang";
import { StripSambung } from "./strip-sambung";

const { w, h } = KOTAK_SEBELAHAN;
const W = lebarAdegan(w, h);

export function AmbilBagian({
  sambung,
  sisi,
  lawan,
  namaAwal = "",
  tutup,
  kirim,
}: {
  sambung: IdSambung;
  sisi: 0 | 1;
  lawan: Bagian | null;
  namaAwal?: string;
  tutup: () => void;
  kirim: (b: Bagian, maju: (n: number) => void) => Promise<void>;
}) {
  const [foto, setFoto] = useState<Foto[]>([]);
  const [ulang, setUlang] = useState<number>();
  const [tinjau, setTinjau] = useState(false);
  const [nama, setNama] = useState(namaAwal);
  const [maju, setMaju] = useState<number | null>(null);
  const n = SAMBUNG[sambung];

  if (!tinjau)
    return (
      <LayarKamera
        key={ulang ?? "semua"}
        judul={n.nama}
        tutup={foto.length === 4 ? () => setTinjau(true) : tutup}
        foto={foto}
        jumlah={4}
        hanya={ulang}
        bidang={() => KOTAK_SEBELAHAN}
        arahan={(i) => n.adegan[i].arahan[sisi]}
        prop={(i) => ({ kotak: `${-W} 0 ${W * 2} 120`, isi: n.adegan[i].prop(W * 2) })}
        adegan={(i) => ({ sambung, sisi, i })}
        samping={{
          posisi: sisi ? "kiri" : "kanan",
          isi: (i) =>
            lawan ? (
              <FotoKecil foto={lawan.foto[i]} alt="" />
            ) : (
              <AdeganSvg
                w={w}
                h={h}
                geng={sisi ? "rani" : "dimas"}
                pose={[n.adegan[i].pose(sisi ? 1 : -1, w, h)]}
                bg={sisi ? C.merah : C.biru}
                className="size-full"
              />
            ),
        }}
        catatan="Fotonya dikunci di HP-mu sebelum dikirim, dan hilang sendiri setelah 24 jam."
        simpan={(i, f) => setFoto((x) => Object.assign(x.slice(), { [i]: f }))}
        selesai={() => {
          setUlang(undefined);
          setTinjau(true);
        }}
      />
    );

  const bagian: Bagian = { nama: nama.trim(), foto };
  const lanjut = async () => {
    setMaju(0);
    try {
      await kirim(bagian, setMaju);
    } catch (e) {
      kabari(pesanGalat(e));
      setMaju(null);
    }
  };
  return (
    <main className="fixed inset-0 grid grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-abu md:grid-cols-[minmax(0,1fr)_420px] md:grid-rows-[auto_minmax(0,1fr)]">
      <header className="flex h-14 items-center px-2 md:col-span-2 md:h-18 md:px-5">
        <Tombol
          ragam="polos"
          ukuran="ikon"
          aria-label="Ambil ulang semuanya"
          onClick={() => {
            setFoto([]);
            setTinjau(false);
          }}
        >
          <ArrowLeft />
        </Tombol>
      </header>
      <StripSambung
        sambung={sambung}
        a={sisi ? lawan : bagian}
        b={sisi ? bagian : lawan}
        tanggal={tanggalPanjang()}
        className="mx-4 mb-4 md:m-10"
      />
      <section className="flex flex-col gap-4 bg-white px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] md:justify-center md:px-8">
        <h1 className="text-3xl md:text-5xl">{sisi ? "Sudah pas?" : "Bagianmu sudah pas?"}</h1>
        <div className="grid grid-cols-4 gap-2">
          {foto.map((f, i) => (
            <button
              key={f.id}
              type="button"
              aria-label={`Ulang foto ${i + 1}`}
              onClick={() => {
                setUlang(i);
                setTinjau(false);
              }}
              className="rounded-sm"
            >
              <span className="block aspect-3/2 overflow-hidden bg-perak">
                <FotoKecil foto={f} alt="" />
              </span>
              <span className="mt-1 block text-sm font-bold underline underline-offset-3">Ulang</span>
            </button>
          ))}
        </div>
        <Kolom
          label="Nama atau kotamu"
          placeholder={sisi ? "Misalnya: Makassar" : "Misalnya: Yogyakarta"}
          value={nama}
          maxLength={18}
          autoComplete="off"
          onChange={(e) => setNama(e.target.value)}
        />
        <Tombol ragam="kuning" ukuran="besar" sibuk={maju !== null} onClick={() => void lanjut()}>
          {maju !== null ? `Mengirim ${Math.round(maju * 100)}%` : sisi ? "Sambungkan" : "Kirim ke dia"}
        </Tombol>
        <p className="text-sm leading-snug text-arang">
          Fotonya dikunci dulu di HP-mu, lalu dititip di server kami di luar Indonesia paling lama 24 jam.{" "}
          <Link href="/privasi#sebelahan" target="_blank" className="font-bold underline underline-offset-3">
            Selengkapnya
          </Link>
        </p>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { KartuNaskah } from "@/components/bilik/kartu-naskah";
import { DariGaleri, Lanjutkan } from "@/components/bilik/lanjutkan";
import { Gambar } from "@/components/gambar";
import { Kaki } from "@/components/situs/kaki";
import { Kepala } from "@/components/situs/kepala";
import { Tautan } from "@/components/ui/tombol";
import { DAFTAR_NASKAH } from "@/lib/naskah";

export const metadata: Metadata = {
  title: "Mau foto apa?",
  description:
    "Pilih satu dari 12 naskah gaya atau foto gaya bebas. Kamera langsung menyala, empat jepretan, stripnya jadi.",
};

export default function Page() {
  return (
    <>
      <Kepala />
      <main className="mx-auto max-w-360 px-5 pt-6 pb-20 md:px-10 md:pt-10 md:pb-30">
        <Lanjutkan />
        <h1 className="text-[14vw] md:text-[min(7vw,104px)]">Mau foto apa?</h1>
        <p className="mt-3 max-w-120 text-lg leading-snug text-arang md:mt-5 md:text-xl">
          Pilih satu, kameranya langsung menyala. Framenya bisa diganti belakangan.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-7 md:mt-12 md:grid-cols-3 md:gap-x-5 md:gap-y-10 xl:grid-cols-4">
          {DAFTAR_NASKAH.map((n) => (
            <KartuNaskah key={n.id} naskah={n} />
          ))}
          <Link
            href="/foto/kamera?naskah=bebas"
            className="group col-span-2 flex items-center gap-6 bg-kuning p-5 md:col-span-3 md:gap-10 md:p-9 xl:col-span-4"
          >
            <Gambar
              kotak="-28 -28 56 56"
              className="size-22 shrink-0 transition-[rotate] duration-300 ease-pantul group-hover:rotate-12 md:size-32"
              isi={`<circle r="25" fill="#fff" stroke="#141414" stroke-width="3"/><path d="M-9 -5v.01M9 -5v.01" stroke="#141414" stroke-width="7" stroke-linecap="round"/><path d="M-10 6q10 10 20 0" fill="none" stroke="#141414" stroke-width="3.6" stroke-linecap="round"/>`}
            />
            <span>
              <span className="block font-judul text-3xl leading-none font-extrabold tracking-tight group-hover:underline md:text-5xl">
                Gaya bebas
              </span>
              <span className="mt-2 block max-w-100 leading-snug md:text-lg">
                Tanpa aba-aba dan tanpa gambar tambahan. Empat jepretan, terserah kamu.
              </span>
            </span>
          </Link>
        </div>
        <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4 border-t-2 border-tinta pt-8 md:mt-20">
          <p className="min-w-60 flex-1 font-judul text-2xl leading-tight font-extrabold tracking-tight">
            Fotonya sudah ada, atau mau mulai dari framenya?
          </p>
          <div className="flex flex-wrap gap-2.5">
            <DariGaleri />
            <Tautan href="/frame" ragam="garis" ukuran="besar">
              Lihat frame
            </Tautan>
          </div>
        </div>
      </main>
      <Kaki />
    </>
  );
}

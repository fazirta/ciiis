import Link from "next/link";
import { Logo } from "@/components/gambar";
import { PilihLatar } from "./pilih-latar";

const TAUT = [
  {
    judul: "Foto",
    isi: [
      ["/foto", "Mulai foto"],
      ["/frame", "Semua frame"],
      ["/frame/buat", "Bikin frame sendiri"],
      ["/riwayat", "Fotoku"],
    ],
  },
  {
    judul: "Fitur lain",
    isi: [
      ["/sebelahan", "Sebelahan"],
      ["/hajatan", "Hajatan"],
      ["/photobooth-ldr", "Photobooth LDR"],
      ["/photobox-online", "Cara cetak foto"],
    ],
  },
  {
    judul: "Info",
    isi: [
      ["/bantuan", "Bantuan"],
      ["/privasi", "Privasi"],
      ["/ketentuan", "Ketentuan"],
    ],
  },
] as const;

export function Kaki() {
  return (
    <footer className="overflow-hidden bg-tinta text-white">
      <div className="mx-auto grid max-w-360 gap-12 px-5 pt-16 md:grid-cols-[1.1fr_1.6fr] md:px-10 md:pt-22">
        <div className="max-w-90">
          <p className="font-judul text-3xl leading-[1.05] font-extrabold tracking-tight">
            Tahun lahir kamu ganjil atau genap?
          </p>
          <p className="mt-3 text-white/75">
            Pas foto KTP pakai latar merah buat tahun ganjil dan biru buat genap. Coba ganti, warna webnya
            ikut berubah.
          </p>
          <PilihLatar className="mt-5 text-tinta" />
        </div>
        <nav aria-label="Menu footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          {TAUT.map((k) => (
            <div key={k.judul}>
              <h2 className="text-lg tracking-normal">{k.judul}</h2>
              <ul className="mt-3 grid gap-0.5">
                {k.isi.map(([ke, nama]) => (
                  <li key={ke}>
                    <Link
                      href={ke}
                      className="inline-block py-1 text-white/80 hover:text-white hover:underline"
                    >
                      {nama}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <Logo muka="#141414" className="mx-auto -mb-[9vw] block h-auto w-[min(92vw,1240px)] pt-16 md:pt-24" />
    </footer>
  );
}

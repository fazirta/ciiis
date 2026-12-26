import Link from "next/link";
import { Logo } from "@/components/drawing";
import { AUTHOR, GITHUB_URL } from "@/lib/site";
import { BackdropPicker } from "./backdrop-picker";

const LINKS = [
  {
    title: "Foto",
    links: [
      ["/foto", "Mulai foto"],
      ["/frame", "Semua frame"],
      ["/frame/buat", "Bikin frame sendiri"],
      ["/riwayat", "Fotoku"],
    ],
  },
  {
    title: "Fitur lain",
    links: [
      ["/sebelahan", "Sebelahan"],
      ["/hajatan", "Hajatan"],
      ["/photobooth-ldr", "Photobooth LDR"],
      ["/photobox-online", "Cara cetak foto"],
    ],
  },
  {
    title: "Info",
    links: [
      ["/bantuan", "Bantuan"],
      ["/privasi", "Privasi"],
      ["/ketentuan", "Ketentuan"],
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="overflow-hidden bg-ink text-white">
      <div className="mx-auto grid max-w-360 gap-12 px-5 pt-16 md:grid-cols-[1.1fr_1.6fr] md:px-10 md:pt-22">
        <div className="max-w-90">
          <p className="font-heading text-3xl leading-[1.05] font-extrabold tracking-tight">
            Tahun lahir kamu ganjil atau genap?
          </p>
          <p className="mt-3 text-white/75">
            Pas foto KTP pakai latar merah buat tahun ganjil dan biru buat genap. Coba ganti, warna webnya
            ikut berubah.
          </p>
          <BackdropPicker className="mt-5 text-ink" />
        </div>
        <nav aria-label="Menu footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          {LINKS.map((column) => (
            <div key={column.title}>
              <h2 className="text-lg tracking-normal">{column.title}</h2>
              <ul className="mt-3 grid gap-0.5">
                {column.links.map(([href, name]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-block py-1 text-white/80 hover:text-white hover:underline"
                    >
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="mx-auto mt-14 flex max-w-360 flex-wrap gap-x-6 gap-y-1 px-5 text-white/80 md:mt-20 md:px-10 [&_a]:inline-block [&_a]:py-1 [&_a]:font-semibold [&_a]:text-white [&_a]:underline [&_a]:underline-offset-4">
        <p>
          Dibuat oleh <a href={AUTHOR.url}>{AUTHOR.name}</a>
        </p>
        <a href={GITHUB_URL}>GitHub</a>
      </div>
      <Logo
        expression="#141414"
        className="mx-auto -mb-[9vw] block h-auto w-[min(92vw,1240px)] pt-10 md:pt-14"
      />
    </footer>
  );
}

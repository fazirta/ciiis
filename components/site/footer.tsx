import Link from "next/link";
import { Drawing, Logo } from "@/components/drawing";
import { SKIN } from "@/lib/art/base";
import { personArt } from "@/lib/art/people";
import { AUTHOR } from "@/lib/site";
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
    title: "Buat acara",
    links: [
      ["/photobooth-bukber", "Bukber"],
      ["/photobooth-wisuda", "Wisuda"],
      ["/photobooth-ulang-tahun", "Ulang tahun"],
      ["/photobooth-nikahan", "Nikahan"],
      ["/photobooth-halal-bihalal", "Halal bihalal"],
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

const PORTRAIT = personArt({ style: "short", skin: SKIN.b, shirt: "#22304A", motif: "buttoned" });

export function Footer() {
  return (
    <footer className="overflow-hidden bg-ink text-white">
      <div className="mx-auto grid max-w-360 gap-12 px-5 pt-16 md:grid-cols-[1fr_1.3fr] md:px-10 md:pt-22 xl:grid-cols-[1fr_2fr]">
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
        <nav aria-label="Menu footer" className="grid grid-cols-2 gap-x-6 gap-y-10 xl:grid-cols-4">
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
      <div className="@container mx-auto mt-12 grid w-[min(92vw,1240px)] *:col-start-1 *:row-start-1 md:mt-20">
        <Logo expression="#141414" className="mt-10.5 -mb-[9vw] h-auto w-full md:mt-0" />
        <a
          href={AUTHOR.url}
          className="group mr-[1.5%] flex items-end gap-2 self-start justify-self-end md:mt-[8cqw] md:gap-[1.3cqw]"
        >
          <Drawing
            box="-33 -69 66 93"
            content={PORTRAIT}
            className="alive h-auto w-[min(42px,11.7cqw)] -rotate-4 rounded-[2px] border-[2.5px] border-white bg-backdrop transition-[rotate] duration-300 ease-bounce group-hover:rotate-3 md:w-[7.1cqw] md:border-[.4cqw]"
          />
          <span className="pb-0.5 whitespace-nowrap md:pb-[1cqw]">
            <span className="block text-xs text-white/75 md:text-[max(13px,1.3cqw)]">Dibuat oleh</span>
            <span className="block font-heading text-[min(15.5px,4.3cqw)] leading-tight font-extrabold tracking-tight group-hover:underline md:text-[max(15px,1.85cqw)]">
              Fazil Tirtana
            </span>
          </span>
        </a>
      </div>
    </footer>
  );
}

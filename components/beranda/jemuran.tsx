import Image from "next/image";
import Link from "next/link";
import { DAFTAR_FRAME } from "@/lib/frame";
import { UKURAN_CONTOH } from "@/lib/contoh";

const JEPIT = ["#DB1514", "#0090FF", "#FFC414", "#141414"];

export function Jemuran() {
  return (
    <div className="relative">
      <span aria-hidden className="absolute inset-x-0 top-3 h-[3px] bg-tinta" />
      <ul className="flex snap-x scroll-px-5 [scrollbar-width:none] gap-5 overflow-x-auto px-5 pb-10 md:scroll-px-10 md:gap-8 md:px-10">
        {DAFTAR_FRAME.map((f, i) => {
          const { w, h } = UKURAN_CONTOH(f.id);
          return (
            <li key={f.id} className="shrink-0 snap-start">
              <Link href={`/frame/${f.id}`} className="group block rounded-sm">
                <span
                  className="relative block origin-top pt-5 transition-[rotate] duration-500 ease-pantul group-hover:rotate-0"
                  style={{ rotate: `${[-1.6, 1.2, -0.7, 1.8, -1.2][i % 5]}deg` }}
                >
                  <span
                    aria-hidden
                    className="absolute top-0 left-1/2 h-9 w-3.5 -translate-x-1/2 rounded-[3px]"
                    style={{ background: JEPIT[i % 4] }}
                  />
                  <Image
                    src={`/contoh/${f.id}.webp`}
                    alt={`Contoh frame ${f.nama}`}
                    width={w}
                    height={h}
                    unoptimized
                    className="h-78 w-auto shadow-[0_6px_14px_rgb(20_20_20/.16)] md:h-110"
                  />
                </span>
                <span className="mt-4 block text-center font-judul text-lg font-extrabold group-hover:underline">
                  {f.nama}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

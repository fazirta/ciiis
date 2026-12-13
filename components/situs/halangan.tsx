import type { ReactNode } from "react";
import { Gambar } from "@/components/gambar";
import { C, K } from "@/lib/seni/dasar";
import { orang } from "@/lib/seni/orang";

const FOTO = { w: 160, h: 107, sela: 10 };
const STRIP = [C.merah, C.biru, C.merah, C.biru]
  .map((bg, i) => {
    const isi =
      i === 1
        ? orang({
            x: 151,
            y: 76,
            s: 0.92,
            r: 8,
            gaya: "poni",
            aks: C.kuning,
            baju: C.kuning,
            kulit: K.b,
            muka: "syok",
          })
        : i === 3
          ? orang({ x: 74, y: 119, s: 0.92, gaya: "pendek", baju: C.tinta, kulit: K.c, muka: "datar" })
          : "";
    return `<svg x="${FOTO.sela}" y="${FOTO.sela + i * (FOTO.h + FOTO.sela)}" width="${FOTO.w}" height="${FOTO.h}"><rect width="100%" height="100%" fill="${bg}"/>${isi}</svg>`;
  })
  .join("");
const TINGGI = FOTO.sela + 4 * (FOTO.h + FOTO.sela) + 34;

export function Halangan({ judul, isi, children }: { judul: string; isi: string; children: ReactNode }) {
  return (
    <main className="grid min-h-svh overflow-hidden bg-abu md:grid-cols-[1.2fr_1fr]">
      <div className="z-10 self-end px-5 pt-10 pb-6 md:self-center md:px-10 md:py-16">
        <h1 className="text-[15vw] md:text-[min(7.6vw,112px)]">{judul}</h1>
        <p className="mt-4 max-w-100 text-lg leading-snug text-arang md:mt-6 md:text-xl">{isi}</p>
        <div className="mt-6 flex flex-wrap gap-2.5 md:mt-8">{children}</div>
      </div>
      <Gambar
        kotak={`0 0 ${FOTO.w + 2 * FOTO.sela} ${TINGGI}`}
        isi={`<rect width="100%" height="100%" fill="#fff"/>${STRIP}`}
        className="hidup mx-auto h-[62svh] w-auto rotate-3 self-start drop-shadow-[0_10px_24px_rgb(20_20_20/.18)] md:h-[92svh] md:self-end"
      />
    </main>
  );
}

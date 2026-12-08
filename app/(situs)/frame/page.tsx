import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FrameKu } from "@/components/frame/frame-ku";
import { Kaki } from "@/components/situs/kaki";
import { Kepala } from "@/components/situs/kepala";
import { cn } from "@/lib/kelas";
import { UKURAN_CONTOH } from "@/lib/contoh";
import { DAFTAR_FRAME } from "@/lib/frame";

export const metadata: Metadata = {
  title: `${DAFTAR_FRAME.length} frame photobooth online, gratis semua`,
  description:
    "Bukber, struk kafe, spanduk pecel lele, kaleng kerupuk, wisuda, lebaran, koran, rapor, dan lainnya. Tulisannya bisa diganti, langsung foto dari browser.",
  alternates: { canonical: "/frame" },
};

export default function Page() {
  return (
    <>
      <Kepala />
      <main className="mx-auto max-w-360 px-5 pt-6 pb-22 md:px-10 md:pt-10 md:pb-34">
        <h1 className="text-[14vw] md:text-[min(7vw,104px)]">Mulai dari framenya juga boleh.</h1>
        <p className="mt-4 max-w-130 text-lg leading-snug text-arang md:mt-6 md:text-xl">
          Semua tulisan di frame bisa kamu ganti, dan banyak yang punya beberapa warna. Ketuk satu buat coba.
        </p>
        <FrameKu />
        <ul className="mt-10 grid grid-flow-dense grid-cols-3 gap-x-3.5 gap-y-8 md:mt-16 md:grid-cols-6 md:gap-x-6 md:gap-y-12">
          {DAFTAR_FRAME.map((f) => {
            const { w, h } = UKURAN_CONTOH(f.id);
            return (
              <li key={f.id} className={cn(w > 480 && "col-span-2", "flex flex-col")}>
                <Link href={`/frame/${f.id}`} className="group block rounded-sm">
                  <Image
                    src={`/contoh/${f.id}.webp`}
                    alt={`Contoh frame ${f.nama}`}
                    width={w}
                    height={h}
                    unoptimized
                    className="h-auto w-full shadow-[0_4px_12px_rgb(20_20_20/.15)] transition-[rotate,scale] duration-300 ease-pantul group-hover:scale-103 group-hover:-rotate-2"
                  />
                  <span className="mt-3 block font-judul text-lg leading-tight font-extrabold tracking-tight group-hover:underline md:text-xl">
                    {f.nama}
                  </span>
                </Link>
                {f.id === "ktp" ? (
                  <Link
                    href="/frame/buat"
                    className="group mt-6 flex flex-1 flex-col justify-end gap-2 bg-kuning p-4 md:p-6"
                  >
                    <span className="font-judul text-2xl leading-none font-extrabold tracking-tight group-hover:underline md:text-4xl">
                      Bikin frame sendiri
                    </span>
                    <span className="text-sm leading-snug md:text-base">
                      Atur warna dan tulisannya, atau unggah desain dari Canva.
                    </span>
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
      </main>
      <Kaki />
    </>
  );
}

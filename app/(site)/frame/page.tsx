import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MyFrames } from "@/components/frame/my-frames";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { cn } from "@/lib/cn";
import { samplePath, sampleSize } from "@/lib/samples";
import { FRAME_LIST } from "@/lib/frames";

export const metadata: Metadata = {
  title: `${FRAME_LIST.length} frame photobooth online gratis`,
  description:
    "Ada frame bukber, wisuda, lebaran, ulang tahun, struk belanja, koran, rapor, dan lainnya. Tulisan dan warnanya bisa diganti.",
  alternates: { canonical: "/frame" },
};

export default function Page() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-360 px-5 pt-6 pb-22 md:px-10 md:pt-10 md:pb-34">
        <h1 className="text-[14vw] md:text-[min(7vw,104px)]">Pilih frame</h1>
        <p className="mt-4 max-w-130 text-lg leading-snug text-charcoal md:mt-6 md:text-xl">
          Tulisan dan warnanya bisa kamu ganti. Klik salah satu buat coba.
        </p>
        <MyFrames />
        <ul className="mt-10 grid grid-flow-dense grid-cols-3 gap-x-3.5 gap-y-8 md:mt-16 md:grid-cols-6 md:gap-x-6 md:gap-y-12">
          {FRAME_LIST.map((f) => {
            const { w, h } = sampleSize(f.id);
            return (
              <li key={f.id} className={cn(w > 480 && "col-span-2", "flex flex-col")}>
                <Link href={`/frame/${f.id}`} className="group block rounded-sm">
                  <Image
                    src={samplePath(f.id)}
                    alt={`Contoh frame ${f.name}`}
                    width={w}
                    height={h}
                    sizes={w > 480 ? "(min-width: 48rem) 30vw, 54vw" : "(min-width: 48rem) 15vw, 27vw"}
                    className="h-auto w-full shadow-[0_4px_12px_rgb(20_20_20/.15)] transition-[rotate,scale] duration-300 ease-bounce group-hover:scale-103 group-hover:-rotate-2"
                  />
                  <span className="mt-3 block font-heading text-lg leading-tight font-extrabold tracking-tight group-hover:underline md:text-xl">
                    {f.name}
                  </span>
                </Link>
                {f.id === "ktp" ? (
                  <Link
                    href="/frame/buat"
                    className="group mt-6 flex flex-1 flex-col justify-end gap-2 bg-yellow p-4 md:p-6"
                  >
                    <span className="font-heading text-2xl leading-none font-extrabold tracking-tight group-hover:underline md:text-4xl">
                      Bikin frame sendiri
                    </span>
                    <span className="text-sm leading-snug md:text-base">
                      Atur sendiri warna dan tulisannya, atau upload desain dari Canva.
                    </span>
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
      </main>
      <Footer />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ThemeCard } from "@/components/booth/theme-card";
import { FromGallery, ResumeSession } from "@/components/booth/resume-session";
import { Drawing } from "@/components/drawing";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { LinkButton } from "@/components/ui/button";
import { THEME_LIST } from "@/lib/themes";

export const metadata: Metadata = {
  title: "Pilih tema foto",
  description:
    "Ada 12 tema foto, mulai dari bukber, wisuda, sampai lebaran. Tiap tema ada arahan posenya. Bisa juga foto gaya bebas.",
  alternates: { canonical: "/foto" },
};

export default function Page() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-360 px-5 pt-6 pb-20 md:px-10 md:pt-10 md:pb-30">
        <ResumeSession />
        <h1 className="text-[14vw] md:text-[min(7vw,104px)]">Mau tema apa?</h1>
        <p className="mt-3 max-w-120 text-lg leading-snug text-charcoal md:mt-5 md:text-xl">
          Tiap tema ada arahan posenya. Frame bisa diganti nanti pas edit.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-7 md:mt-12 md:grid-cols-3 md:gap-x-5 md:gap-y-10 xl:grid-cols-4">
          {THEME_LIST.map((theme) => (
            <ThemeCard key={theme.id} id={theme.id} />
          ))}
          <Link
            href="/foto/kamera?theme=bebas"
            className="group col-span-2 flex items-center gap-6 bg-yellow p-5 md:col-span-3 md:gap-10 md:p-9 xl:col-span-4"
          >
            <Drawing
              box="-28 -28 56 56"
              className="size-22 shrink-0 transition-[rotate] duration-300 ease-bounce group-hover:rotate-12 md:size-32"
              content={`<circle r="25" fill="#fff" stroke="#141414" stroke-width="3"/><path d="M-9 -5v.01M9 -5v.01" stroke="#141414" stroke-width="7" stroke-linecap="round"/><path d="M-10 6q10 10 20 0" fill="none" stroke="#141414" stroke-width="3.6" stroke-linecap="round"/>`}
            />
            <span>
              <span className="block font-heading text-3xl leading-none font-extrabold tracking-tight group-hover:underline md:text-5xl">
                Gaya bebas
              </span>
              <span className="mt-2 block max-w-100 leading-snug md:text-lg">
                Tanpa arahan pose. Foto 4 kali sesuka kamu.
              </span>
            </span>
          </Link>
        </div>
        <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4 border-t-2 border-ink pt-8 md:mt-20">
          <p className="min-w-60 flex-1 font-heading text-2xl leading-tight font-extrabold tracking-tight">
            Udah punya foto? Atau mau lihat frame dulu?
          </p>
          <div className="flex flex-wrap gap-2.5">
            <FromGallery />
            <LinkButton href="/frame" variant="outline" size="large">
              Lihat frame
            </LinkButton>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

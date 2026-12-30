import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TryFrame } from "@/components/frame/try-frame";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { frameNote } from "@/lib/frame-notes";
import { samplePath, sampleSize, sampleSizes } from "@/lib/samples";
import { findFrame, FRAME_LIST } from "@/lib/frames";
import { THEMES } from "@/lib/themes";

export const generateStaticParams = () => FRAME_LIST.map((f) => ({ id: f.id }));

export async function generateMetadata({ params }: PageProps<"/frame/[id]">): Promise<Metadata> {
  const f = findFrame((await params).id);
  if (!f) return {};
  return {
    title: `Frame photobooth ${f.name}`,
    description: `${f.story} Isi ${f.count} foto, gratis, langsung dari browser HP.`,
    alternates: { canonical: `/frame/${f.id}` },
  };
}

export default function Page({ params }: PageProps<"/frame/[id]">) {
  return (
    <>
      <Header />
      <Suspense fallback={<main className="min-h-svh" />}>
        <Content params={params} />
      </Suspense>
      <Footer />
    </>
  );
}

async function Content({ params }: Pick<PageProps<"/frame/[id]">, "params">) {
  const f = findFrame((await params).id);
  if (!f) notFound();
  const theme = THEMES[f.theme];
  const note = frameNote(f.id);
  const index = FRAME_LIST.findIndex((x) => x.id === f.id);
  const others = Array.from({ length: 7 }, (_, i) => FRAME_LIST[(index + i + 1) % FRAME_LIST.length]).filter(
    (x) => sampleSize(x.id).w === 480,
  );
  const { w, h } = sampleSize(f.id);
  const size = w > h ? "8,6 × 5,4 cm (seukuran KTP)" : w > 480 ? "10 × 15 cm (4R)" : "5 × 15 cm";
  return (
    <main>
      <div className="mx-auto md:grid md:max-w-none md:grid-cols-[1fr_1.1fr] md:gap-[5vw] md:pr-[5vw]">
        <TryFrame id={f.id} alt={note.alt} examples={note.examples} />
        <div className="px-5 pt-12 pb-18 md:col-start-2 md:max-w-150 md:px-0 md:pb-28">
          <h2 className="text-2xl">Tentang frame ini</h2>
          <p className="mt-3 text-lg leading-snug text-charcoal">{note.about}</p>
          {note.guide ? (
            <Link
              href={note.guide.href}
              className="mt-3 inline-block text-lg font-bold underline underline-offset-4"
            >
              {note.guide.name}
            </Link>
          ) : null}
          <h2 className="mt-12 text-2xl">Arahan posenya</h2>
          <ol className="mt-3 border-t-2 border-ink">
            {theme.scenes.slice(0, Math.max(3, f.count)).map((scene) => (
              <li key={scene.prompt} className="border-b-2 border-gray py-3 font-heading text-xl font-bold">
                {scene.prompt}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-charcoal">
            Mau tema lain? Pilih di{" "}
            <Link href="/foto" className="font-bold text-ink underline underline-offset-4">
              daftar tema
            </Link>
            .
          </p>
          <h2 className="mt-12 text-2xl">Ukuran cetak</h2>
          <p className="mt-3 text-lg leading-snug text-charcoal">
            Isinya {f.count} foto, ukurannya {size}. Kalau mau dicetak, baca dulu{" "}
            <Link href="/photobox-online" className="font-bold text-ink underline underline-offset-4">
              cara cetaknya
            </Link>
            .
          </p>
        </div>
      </div>
      <section className="bg-gray py-16 md:py-24">
        <h2 className="mx-auto max-w-360 px-5 text-4xl md:px-10 md:text-6xl">Frame lainnya</h2>
        <ul className="mx-auto mt-8 flex max-w-360 [scrollbar-width:none] gap-5 overflow-x-auto px-5 md:gap-8 md:px-10">
          {others.map((x) => (
            <li key={x.id} className="shrink-0">
              <Link href={`/frame/${x.id}`} className="group block rounded-sm">
                <Image
                  src={samplePath(x.id)}
                  alt={frameNote(x.id).alt}
                  width={480}
                  height={1440}
                  sizes={sampleSizes(x.id, 320, 420)}
                  className="h-80 w-auto transition-[rotate] duration-300 ease-bounce group-hover:-rotate-2 md:h-105"
                />
                <span className="mt-3 block font-heading text-lg font-extrabold group-hover:underline">
                  {x.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CobaFrame } from "@/components/frame/coba-frame";
import { Kaki } from "@/components/situs/kaki";
import { Kepala } from "@/components/situs/kepala";
import { UKURAN_CONTOH } from "@/lib/contoh";
import { cariFrame, DAFTAR_FRAME } from "@/lib/frame";
import { NASKAH } from "@/lib/naskah";

export const generateStaticParams = () => DAFTAR_FRAME.map((f) => ({ id: f.id }));

export async function generateMetadata({ params }: PageProps<"/frame/[id]">): Promise<Metadata> {
  const f = cariFrame((await params).id);
  if (!f) return {};
  return {
    title: `Frame ${f.nama} buat photobooth online`,
    description: `${f.cerita} Buka di browser HP, isi ${f.jumlah} foto, langsung jadi strip. Gratis.`,
    alternates: { canonical: `/frame/${f.id}` },
  };
}

export default function Page({ params }: PageProps<"/frame/[id]">) {
  return (
    <>
      <Kepala />
      <Suspense fallback={<main className="min-h-svh" />}>
        <Isi params={params} />
      </Suspense>
      <Kaki />
    </>
  );
}

async function Isi({ params }: Pick<PageProps<"/frame/[id]">, "params">) {
  const f = cariFrame((await params).id);
  if (!f) notFound();
  const n = NASKAH[f.naskah];
  const urut = DAFTAR_FRAME.findIndex((x) => x.id === f.id);
  const lain = Array.from({ length: 7 }, (_, i) => DAFTAR_FRAME[(urut + i + 1) % DAFTAR_FRAME.length]).filter(
    (x) => UKURAN_CONTOH(x.id).w === 480,
  );
  const { w, h } = UKURAN_CONTOH(f.id);
  const ukuran = w > h ? "8,6 × 5,4 cm, seukuran kartu" : w > 480 ? "10 × 15 cm (4R)" : "5 × 15 cm";
  return (
    <main>
      <div className="mx-auto md:grid md:max-w-none md:grid-cols-[1fr_1.1fr] md:gap-[5vw] md:pr-[5vw]">
        <CobaFrame id={f.id} />
        <div className="px-5 pt-12 pb-18 md:col-start-2 md:max-w-150 md:px-0 md:pb-28">
          <h2 className="text-2xl">Aba-aba bawaannya</h2>
          <ol className="mt-3 border-t-2 border-tinta">
            {n.adegan.slice(0, Math.max(3, f.jumlah)).map((a) => (
              <li key={a.arahan} className="border-b-2 border-abu py-3 font-judul text-xl font-bold">
                {a.arahan}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-arang">
            Mau gaya sendiri? Naskahnya bisa diganti di{" "}
            <Link href="/foto" className="font-bold text-tinta underline underline-offset-4">
              daftar naskah
            </Link>
            .
          </p>
          <h2 className="mt-12 text-2xl">Kalau mau dicetak</h2>
          <p className="mt-3 text-lg leading-snug text-arang">
            Isinya {f.jumlah} foto, ukuran jadinya {ukuran}. Simpan sebagai lembar cetak, lalu{" "}
            <Link href="/photobox-online" className="font-bold text-tinta underline underline-offset-4">
              bawa ke tukang cetak foto
            </Link>
            .
          </p>
        </div>
      </div>
      <section className="bg-abu py-16 md:py-24">
        <h2 className="mx-auto max-w-360 px-5 text-4xl md:px-10 md:text-6xl">Frame yang lain</h2>
        <ul className="mx-auto mt-8 flex max-w-360 [scrollbar-width:none] gap-5 overflow-x-auto px-5 md:gap-8 md:px-10">
          {lain.map((x) => (
            <li key={x.id} className="shrink-0">
              <Link href={`/frame/${x.id}`} className="group block rounded-sm">
                <Image
                  src={`/contoh/${x.id}.webp`}
                  alt={`Contoh frame ${x.nama}`}
                  width={480}
                  height={1440}
                  unoptimized
                  className="h-80 w-auto transition-[rotate] duration-300 ease-pantul group-hover:-rotate-2 md:h-105"
                />
                <span className="mt-3 block font-judul text-lg font-extrabold group-hover:underline">
                  {x.nama}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

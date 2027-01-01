import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { MyFrames } from "@/components/frame/my-frames";
import { Faq } from "@/components/site/faq";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { cn } from "@/lib/cn";
import { samplePath, sampleSize } from "@/lib/samples";
import { frameNote } from "@/lib/frame-notes";
import { FRAMES, FRAME_LIST, type FrameId } from "@/lib/frames";

export const metadata: Metadata = {
  title: `${FRAME_LIST.length} frame photobooth online gratis`,
  description:
    "Ada frame bukber, wisuda, lebaran, ulang tahun, struk belanja, koran, rapor, dan lainnya. Tulisan dan warnanya bisa diganti.",
  alternates: { canonical: "/frame" },
};

const OCCASIONS: { name: string; frames: FrameId[]; guide?: { href: string; name: string } }[] = [
  {
    name: "Ramadan dan Lebaran",
    frames: ["bukber", "lebaran", "mudik"],
    guide: { href: "/photobooth-bukber", name: "Ide foto buat bukber" },
  },
  {
    name: "Silaturahmi",
    frames: ["halalbihalal", "grup"],
    guide: { href: "/photobooth-halal-bihalal", name: "Ide foto buat halal bihalal" },
  },
  {
    name: "Wisuda",
    frames: ["wisuda", "rapor", "koran"],
    guide: { href: "/photobooth-wisuda", name: "Ide foto buat wisuda" },
  },
  {
    name: "Ulang tahun",
    frames: ["ultah", "karaoke", "bunga"],
    guide: { href: "/photobooth-ulang-tahun", name: "Ide foto buat ulang tahun" },
  },
  {
    name: "Nikahan",
    frames: ["hajatan", "bunga", "polos"],
    guide: { href: "/photobooth-nikahan", name: "Cara pasang photobooth di nikahan" },
  },
  {
    name: "Lagi jauhan",
    frames: ["perangko", "film"],
    guide: { href: "/photobooth-ldr", name: "Foto berdua dari dua kota" },
  },
  { name: "Nongkrong", frames: ["struk", "spanduk", "kaleng", "ktp", "konser"] },
  { name: "Kumpul keluarga", frames: ["grup", "kalender", "pasfoto"] },
  { name: "Hari besar", frames: ["imlek", "merdeka"] },
];

const QUESTIONS = [
  {
    question: "Semua framenya gratis?",
    answer: "Gratis semua, termasuk pilihan warna, filter, dan stikernya.",
  },
  {
    question: "Udah telanjur foto, bisa ganti frame?",
    answer:
      "Bisa, fotonya nggak perlu diulang. Pas lagi edit, buka Frame terus pilih yang lain. Kalau isi framenya lebih banyak dari foto kamu, ada foto yang muncul dua kali.",
  },
  {
    question: "Ukurannya berapa?",
    answer: (
      <>
        Kebanyakan 5 × 15 cm, jadi satu lembar 4R muat dua strip. Kalender, Koran, Rapor, dan Pas foto
        ukurannya satu lembar 4R penuh, terus KTP seukuran kartu. Cara cetaknya ada di{" "}
        <Link href="/photobox-online">halaman cetak foto</Link>.
      </>
    ),
  },
  {
    question: "Bisa pakai desain sendiri?",
    answer: (
      <>
        Bisa. Bikin desainnya di Canva, simpan jadi PNG transparan, terus upload di{" "}
        <Link href="/frame/buat">Bikin frame sendiri</Link>. Desainnya cuma kesimpan di HP kamu.
      </>
    ),
  },
];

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
          {FRAME_LIST.map((f, i) => {
            const { w, h } = sampleSize(f.id);
            return (
              <li key={f.id} className={cn(w > 480 && "col-span-2", "flex flex-col")}>
                <Link href={`/frame/${f.id}`} className="group block rounded-sm">
                  <Image
                    src={samplePath(f.id)}
                    alt={frameNote(f.id).alt}
                    width={w}
                    height={h}
                    sizes={w > 480 ? "(min-width: 48rem) 30vw, 54vw" : "(min-width: 48rem) 15vw, 27vw"}
                    loading={i < 5 ? "eager" : undefined}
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
        <h2 className="mt-22 text-[13vw] md:mt-34 md:text-[min(6.4vw,92px)]">Cari sesuai acaranya</h2>
        <ul className="mt-8 grid md:mt-12 md:grid-cols-2 md:gap-x-10">
          {OCCASIONS.map((occasion) => (
            <li key={occasion.name} className="border-t-2 border-ink py-6 md:py-7">
              <h3 className="text-[26px] md:text-3xl">{occasion.name}</h3>
              <p className="mt-2 text-[17px] text-charcoal">
                {occasion.frames.map((id, i) => (
                  <Fragment key={id}>
                    {i ? ", " : "Frame "}
                    <Link href={`/frame/${id}`} className="font-bold text-ink hover:underline">
                      {FRAMES[id].name}
                    </Link>
                  </Fragment>
                ))}
              </p>
              {occasion.guide ? (
                <Link
                  href={occasion.guide.href}
                  className="mt-1.5 inline-block text-[17px] font-bold underline underline-offset-4"
                >
                  {occasion.guide.name}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="mt-22 grid gap-8 md:mt-34 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Sering ditanyain</h2>
          <Faq items={QUESTIONS} />
        </div>
      </main>
      <Footer />
    </>
  );
}

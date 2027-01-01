import type { Metadata } from "next";
import Link from "next/link";
import { Drawing, SceneSvg } from "@/components/drawing";
import { FrameRow } from "@/components/frame/frame-row";
import { CopyMessage } from "@/components/site/copy-message";
import { Faq } from "@/components/site/faq";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { LinkButton } from "@/components/ui/button";
import { SKIN } from "@/lib/art/base";
import { frameStripSvg } from "@/lib/art/compose";
import { EVENT_DAYS } from "@/lib/event";
import { THEMES } from "@/lib/themes";

export const metadata: Metadata = {
  title: "Photobooth online buat halal bihalal",
  description:
    "Frame halal bihalal gratis dengan ucapan mohon maaf lahir batin. Ada pose salaman sampai nyomot nastar, dan satu album buat semua keluarga.",
  alternates: { canonical: "/photobooth-halal-bihalal" },
};

const GREENS = ["#EAF4E4", "#BFE3D0", "#FFE9A8", "#EAF4E4"];

const STRIPS = [
  {
    caption: "Buat keluarga besar",
    strip: frameStripSvg("keluarga", "halalbihalal", {
      color: "green",
      theme: "halalbihalal",
      texts: {
        title1: "Mohon maaf",
        title2: "lahir & batin",
        family: "Keluarga Besar H. Ciiis",
        year: "Syawal 1448 H",
      },
    }),
  },
  {
    caption: "Buat kantor atau komunitas",
    strip: frameStripSvg("kantor", "halalbihalal", {
      color: "navy",
      theme: "halalbihalal",
      crew: [
        { style: "peci", shirt: "#F4F1EA", skin: SKIN.c, motif: "buttoned" },
        { style: "hijab", accessory: "#BFD8C6", shirt: "#2F6B4F", skin: SKIN.b },
        { style: "short", glasses: true, shirt: "#F4F1EA", skin: SKIN.b },
      ],
      texts: {
        title1: "Maaf ya,",
        title2: "yang kemarin",
        family: "Divisi Lembur",
        year: "Halal Bihalal Kantor",
      },
    }),
  },
  {
    caption: "Buat ucapan di medsos",
    strip: frameStripSvg("ucapan", "halalbihalal", {
      color: "yellow",
      theme: "halalbihalal",
      texts: {
        title1: "Minal aidin",
        title2: "wal faizin",
        family: "Sepupu Pihak Ibu",
        year: "Lebaran ke-8",
      },
    }),
  },
];

const QUESTIONS = [
  {
    question: "Halal bihalal sama Lebaran bedanya apa?",
    answer: (
      <>
        Lebaran buat hari raya-nya, halal bihalal buat acara kumpul dan salaman setelahnya, bisa sampai
        berbulan-bulan. Framenya mirip, tapi nama acaranya bisa ditulis sendiri di{" "}
        <Link href="/frame/halalbihalal">frame Halal bihalal</Link>.
      </>
    ),
  },
  {
    question: "Bisa dipakai buat acara kantor atau RT?",
    answer:
      "Bisa. Tulis nama acaranya di frame, terus bikin Hajatan biar foto semua orang masuk ke satu album yang bisa di-download sekaligus.",
  },
  {
    question: "Albumnya aktif sampai kapan?",
    answer: `${EVENT_DAYS} hari sejak acaranya dibuat. Download dulu sebelum lewat, foto sama ucapannya jadi satu file ZIP.`,
  },
];

export default function Page() {
  const { scenes, crew } = THEMES.halalbihalal;
  return (
    <>
      <Header tone="night" />
      <main>
        <section className="bg-night pt-18 text-white md:pt-22">
          <div className="mx-auto max-w-360 px-5 pt-3 pb-7 md:grid md:grid-cols-[1.5fr_1fr] md:items-end md:gap-10 md:px-10 md:pt-[4svh] md:pb-16">
            <h1 className="max-w-[6em] text-[15.5vw] md:text-[min(8.5vw,16svh)]">
              Photobooth buat halal bihalal
            </h1>
            <div className="mt-5 md:mt-0 md:pb-3">
              <p className="max-w-96 text-[17px] leading-snug font-semibold md:text-xl">
                Mumpung keluarga besar lagi kumpul. Salaman dulu, foto bareng, terus kirim stripnya ke grup.
              </p>
              <LinkButton
                href="/foto/kamera?theme=halalbihalal"
                variant="yellow"
                size="large"
                className="mt-5 md:mt-6"
              >
                Mulai foto halal bihalal
              </LinkButton>
            </div>
          </div>
          <ol className="grid grid-cols-2 md:grid-cols-4">
            {scenes.map((scene, i) => (
              <li key={scene.prompt} className="flex flex-col">
                <div className="flex-1 px-5 pt-5 pb-4 md:px-10 md:pt-0 md:pb-5">
                  <p className="font-heading text-2xl leading-none font-extrabold tracking-tight tabular-nums md:text-4xl">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <p className="mt-1.5 text-base leading-snug font-semibold md:text-xl">{scene.prompt}</p>
                </div>
                <SceneSvg
                  w={176}
                  h={140}
                  crew={crew}
                  pose={scene.poses}
                  bg={GREENS[i]}
                  prop={scene.prop}
                  title={`Contoh pose ${scene.prompt}`}
                />
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-gray">
          <div className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-28">
            <div className="md:grid md:grid-cols-[1.4fr_1fr] md:items-end md:gap-12">
              <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Ucapannya bebas</h2>
              <div className="mt-4 md:mt-0 md:pb-2">
                <p className="max-w-105 text-lg leading-snug text-charcoal">
                  Judul, nama acara, dan tahunnya bisa diganti. Warnanya ada empat, tinggal pilih yang paling
                  mirip dekorasi.
                </p>
                <LinkButton href="/frame/halalbihalal" className="mt-4">
                  Tulis ucapan sendiri
                </LinkButton>
              </div>
            </div>
            <ul className="mt-9 grid grid-cols-2 gap-x-5 gap-y-10 md:mt-14 md:grid-cols-3 md:gap-8">
              {STRIPS.map(({ caption, strip }) => (
                <li key={caption}>
                  <Drawing
                    box={`0 0 ${strip.w} ${strip.h}`}
                    content={strip.content}
                    title={`Contoh strip halal bihalal. ${caption}`}
                    className="block h-auto w-full"
                  />
                  <p className="mt-3.5 text-lg leading-snug font-bold">{caption}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-maroon text-ivory">
          <div className="mx-auto grid max-w-360 gap-10 px-5 py-18 md:grid-cols-2 md:items-center md:gap-16 md:px-10 md:py-28">
            <div>
              <h2 className="text-[13vw] md:text-[min(5.4vw,78px)]">Kumpulin foto dari semua keluarga</h2>
              <p className="mt-4 max-w-110 text-lg leading-snug">
                Buat acara di Hajatan, terus kirim linknya ke grup keluarga. Tiap keluarga foto dari HP
                masing-masing dan hasilnya masuk ke satu album yang bisa dibuka bareng.
              </p>
              <LinkButton href="/hajatan/buat" variant="yellow" size="large" className="mt-6">
                Buat acara
              </LinkButton>
            </div>
            <div className="justify-self-end">
              <p className="ml-auto max-w-120 rounded-lg rounded-tr-none bg-[#d5f7ce] px-5 py-4 text-lg leading-snug text-ink md:px-7 md:py-6 md:text-[22px]">
                Keluarga besar, nanti pas halal bihalal foto di sini ya: [link acara]. Satu HP cukup buat satu
                keluarga. Habis foto klik Kirim ke album, biar semuanya ngumpul di satu tempat.
              </p>
              <div className="mt-4 flex justify-end">
                <CopyMessage text="Keluarga besar, nanti pas halal bihalal foto di sini ya: [link acara]. Satu HP cukup buat satu keluarga. Habis foto klik Kirim ke album, biar semuanya ngumpul di satu tempat." />
              </div>
            </div>
          </div>
        </section>

        <section className="py-18 md:py-30">
          <div className="mx-auto max-w-360">
            <h2 className="px-5 text-[13vw] md:px-10 md:text-[min(6.4vw,92px)]">Frame buat halal bihalal</h2>
            <div className="mt-8 md:mt-14">
              <FrameRow
                items={[
                  ["halalbihalal", "Ucapan mohon maaf lahir batin."],
                  ["lebaran", "Kalau dipakai pas hari raya."],
                  ["grup", "Buat halal bihalal di rumah bareng sepupu."],
                  ["hajatan", "Kalau sekalian ngadain syukuran."],
                ]}
              />
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-360 gap-8 px-5 pb-20 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:pb-34">
          <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Sering ditanyain</h2>
          <Faq items={QUESTIONS} />
        </section>
      </main>
      <Footer />
    </>
  );
}

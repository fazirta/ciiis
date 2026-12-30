import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Drawing } from "@/components/drawing";
import { BigScreen } from "@/components/event/big-screen";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Faq } from "@/components/site/faq";
import { LinkButton } from "@/components/ui/button";
import { EVENT_DAYS, MAX_STRIPS, type EventInfo, type EventStrip } from "@/lib/event";
import { samplePath } from "@/lib/samples";
import { SITE_URL } from "@/lib/site";
import { HEADLINES, tableCard, CARD_SIZE } from "@/lib/art/cards";
import { PENJOR_BOX, penjor } from "@/lib/art/janur";

export const metadata: Metadata = {
  title: "Photobooth buat nikahan dan acara",
  description:
    "Bikin photobooth sendiri buat acara kamu. Cetak QR, taruh di meja, tamu foto dari HP masing-masing, hasilnya masuk ke satu album. Gratis.",
  alternates: { canonical: "/hajatan" },
};

const SAMPLE_EVENT: EventInfo = {
  id: "sample",
  name: "Rani & Dimas",
  details: "Bandung, 12 Juni 2027",
  frame: "hajatan",
  color: "maroon",
  texts: {},
  isOpen: true,
  guestAlbum: true,
  createdAt: 0,
  expiresAt: 0,
};
const GUESTS = [
  ["Geng kos Cisitu", "Happy wedding! Rendangnya enak banget 😭"],
  ["Keluarga Pak Haji Udin", "Semoga sakinah mawaddah warahmah"],
  ["Tim lantai 4", "Selamat Dimas! Senin jangan lupa masuk wkwk"],
  ["Bridesmaid", "Akhirnya sah jugaaa, happy for you Ran!"],
  ["Teman SMP Rani", "Nggak nyangka Rani nikah duluan"],
  ["Om dan Tante Bekasi", "Selamat menempuh hidup baru, Nak"],
] as const;
const STRIP: EventStrip[] = GUESTS.map(([name, note], i) => ({
  id: `guest-${i}`,
  time: 1_000_003 - i * 7,
  name,
  note,
  w: 200,
  h: 600,
  hidden: false,
  thumb: `/samples/guest-${i + 1}.webp`,
  full: `/samples/guest-${i + 1}.webp`,
}));

const FEATURES = [
  {
    title: "Album",
    text: "Semua foto tamu kumpul di satu halaman. Kalau ada yang kurang pantas, bisa kamu sembunyikan atau hapus.",
  },
  {
    title: "Ucapan",
    text: "Tamu bisa sekalian nulis ucapan pas kirim foto.",
  },
  {
    title: "Layar besar",
    text: "Foto yang masuk bisa langsung tampil di TV atau proyektor.",
  },
  {
    title: "Download sekaligus",
    text: "Semua foto dan ucapan bisa di-download jadi satu file ZIP.",
  },
];

const QUESTIONS = [
  {
    question: "Biayanya berapa?",
    answer: "Gratis. Semua fitur di halaman ini bisa dipakai tanpa bayar.",
  },
  {
    question: "Tamu harus install aplikasi?",
    answer:
      "Nggak perlu, bikin akun juga nggak. Habis scan QR langsung kebuka di browser. Kalau kameranya bermasalah, tamu bisa pakai foto dari galeri.",
  },
  {
    question: "Maksimal berapa foto?",
    answer: `Satu acara bisa nampung ${MAX_STRIPS} strip. Albumnya bisa dibuka sampai ${EVENT_DAYS} hari sejak acaranya dibuat, jadi jangan lupa di-download dulu.`,
  },
  {
    question: "Kalau sinyal di gedungnya jelek?",
    answer:
      "Yang dikirim cuma hasil stripnya, sekitar 1 MB, jadi sinyal pas-pasan harusnya masih bisa. Kalau bener-bener nggak ada sinyal, fotonya tetap bisa disimpan di HP tamu.",
  },
  {
    question: "Siapa aja yang bisa lihat albumnya?",
    answer: (
      <>
        Semua yang punya link atau QR acaranya. Kalau maunya cuma kamu yang bisa lihat, matikan “Tamu bisa
        lihat album” di pengaturan. Tamu juga bisa hapus fotonya sendiri. Lengkapnya ada di{" "}
        <Link href="/privasi">halaman privasi</Link>.
      </>
    ),
  },
  {
    question: "Bisa buat acara selain nikahan?",
    answer: "Bisa. Ada frame buat wisuda, ulang tahun, bukber, halalbihalal, 17-an, Imlek, sama yang polos.",
  },
];

export default function Page() {
  const card = (headline: string, paper = "#FFC414", text = "#141414") =>
    tableCard({
      link: `${SITE_URL}/hajatan`,
      headline,
      name: SAMPLE_EVENT.name,
      details: SAMPLE_EVENT.details,
      paper,
      text,
      count: 3,
    });
  return (
    <>
      <Header tone="maroon" />
      <main>
        <section className="relative overflow-hidden bg-maroon pt-18 pb-12 text-ivory md:pt-22 md:pb-20">
          <Drawing
            box={PENJOR_BOX}
            content={penjor()}
            className="absolute top-34 -right-28 h-120 w-auto -scale-x-100 overflow-visible md:top-14 md:right-[2.5vw] md:h-[min(82vh,780px,62vw)]"
          />
          <Drawing
            box={PENJOR_BOX}
            content={penjor()}
            className="absolute top-14 left-[2.5vw] hidden h-[min(82vh,780px,62vw)] w-auto overflow-visible md:block"
          />
          <div className="relative px-5 pt-3 md:pt-[4svh] md:text-center">
            <h1 className="max-w-[8em] text-[14.5vw] md:mx-auto md:max-w-[7em] md:text-[min(7.6vw,13svh)]">
              Photobooth buat acara
            </h1>
            <p className="mt-4 max-w-70 text-[17px] leading-snug font-semibold md:mx-auto md:mt-6 md:max-w-130 md:text-xl">
              Cetak QR-nya, taruh di meja. Tamu tinggal scan dan foto dari HP masing-masing, hasilnya langsung
              masuk ke album acara.
            </p>
            <LinkButton href="/hajatan/buat" variant="yellow" size="large" className="mt-6 md:mt-7">
              Buat acara
            </LinkButton>
          </div>
          <div className="relative mx-auto mt-10 px-5 md:mt-14 md:w-[min(74vw,1120px)] md:px-0">
            <div className="aspect-video overflow-hidden rounded-[1vw] border-[1.6vw] border-ink bg-ink md:border-[min(.9vw,14px)]">
              <BigScreen event={SAMPLE_EVENT} strips={STRIP} link={`${SITE_URL}/hajatan`} />
            </div>
            <span
              aria-hidden
              className="mx-auto block h-[2vw] w-[34%] bg-ink md:h-5"
              style={{ clipPath: "polygon(14% 0,86% 0,100% 100%,0 100%)" }}
            />
          </div>
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="max-w-[10em] text-[13vw] md:text-[min(6.4vw,92px)]">Cara pakainya</h2>
          <ol className="mt-10 grid gap-14 md:mt-16 md:grid-cols-3 md:gap-10">
            <li>
              <div className="relative aspect-4/3 overflow-hidden bg-ivory md:aspect-square">
                <Image
                  src={samplePath("hajatan")}
                  alt=""
                  width={480}
                  height={1440}
                  sizes="(min-width: 48rem) 14vw, 44vw"
                  className="absolute top-[34%] left-1/2 h-auto w-[44%] -translate-x-1/2 rotate-3 shadow-[0_10px_24px_rgb(20_20_20/.2)]"
                />
                <p className="absolute top-[8%] left-1/2 w-[72%] -translate-x-1/2 rounded-md border-2 border-ink bg-white px-4 py-3 text-lg font-semibold">
                  Rani & Dimas
                  <span
                    aria-hidden
                    className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-ink align-[-3px]"
                  />
                </p>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Buat acaranya</h3>
              <p className="mt-2 max-w-100 text-[17px] text-charcoal">
                Isi nama acara, pilih frame dan warnanya. Nama acara otomatis muncul di semua foto tamu.
              </p>
            </li>
            <li>
              <div className="grid aspect-4/3 place-items-center overflow-hidden bg-yellow md:aspect-square">
                <div className="grid w-[56%] -rotate-3 grid-cols-2 bg-white shadow-[0_10px_24px_rgb(20_20_20/.22)] md:w-[62%]">
                  {[0, 1, 2, 3].map((i) => (
                    <Drawing
                      key={i}
                      box={`0 0 ${CARD_SIZE.w} ${CARD_SIZE.h}`}
                      content={card(HEADLINES[1], "#7A2230", "#FFF7DF")}
                      className="block h-auto w-full"
                    />
                  ))}
                </div>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Cetak kartu QR</h3>
              <p className="mt-2 max-w-100 text-[17px] text-charcoal">
                Satu lembar A4 isinya 4 kartu. Tinggal digunting dan ditaruh di tiap meja.
              </p>
            </li>
            <li>
              <div className="relative aspect-4/3 overflow-hidden bg-[#D9E27A] md:aspect-square">
                <Image
                  src="/samples/guest-3.webp"
                  alt=""
                  width={360}
                  height={1080}
                  unoptimized
                  className="absolute top-[9%] left-[8%] h-auto w-[38%] -rotate-4 shadow-[0_10px_24px_rgb(20_20_20/.2)]"
                />
                <div className="absolute top-[24%] right-[7%] w-[45%] rounded-lg rounded-bl-none bg-white p-4 leading-snug md:p-5">
                  <p className="text-[17px] font-semibold md:text-xl">
                    Selamat Dimas! Senin jangan lupa masuk wkwk
                  </p>
                  <p className="mt-2 text-[15px] text-charcoal">Tim lantai 4</p>
                </div>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Tamu tinggal scan</h3>
              <p className="mt-2 max-w-100 text-[17px] text-charcoal">
                Langsung foto dari HP masing-masing, nggak perlu install apa-apa. Bisa sekalian nulis ucapan.
              </p>
            </li>
          </ol>
        </section>

        <section className="bg-gray">
          <div className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-28">
            <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Yang kamu dapat</h2>
            <dl className="mt-8 md:mt-12">
              {FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="grid gap-x-10 gap-y-1.5 border-t-2 border-ink py-6 last:border-b-2 md:grid-cols-[1fr_1.6fr] md:items-baseline md:py-8"
                >
                  <dt className="font-heading text-[26px] leading-none font-extrabold tracking-tight md:text-4xl">
                    {feature.title}
                  </dt>
                  <dd className="max-w-150 text-[17px] text-charcoal md:text-lg">{feature.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="mx-auto grid max-w-360 gap-8 px-5 py-18 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:py-30">
          <div>
            <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Sering ditanyain</h2>
            <p className="mt-4 max-w-80 text-lg leading-snug text-charcoal">
              Buat nikahan?{" "}
              <Link href="/photobooth-nikahan" className="font-bold text-ink underline underline-offset-4">
                Lihat persiapannya dari H-7
              </Link>
            </p>
            <LinkButton href="/hajatan/buat" size="large" className="mt-6">
              Buat acara
            </LinkButton>
          </div>
          <Faq items={QUESTIONS} />
        </section>
      </main>
      <Footer />
    </>
  );
}

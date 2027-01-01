import type { Metadata } from "next";
import Link from "next/link";
import { Clothesline } from "@/components/home/clothesline";
import { EventTable } from "@/components/home/event-table";
import { DuoTeaser } from "@/components/home/duo-teaser";
import { Hero } from "@/components/home/hero";
import { ThemePicker } from "@/components/home/theme-picker";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Faq } from "@/components/site/faq";
import { LinkButton } from "@/components/ui/button";
import { FRAME_LIST } from "@/lib/frames";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const STORAGE = [
  {
    what: "Foto biasa",
    where: "Cuma ada di HP kamu, nggak di-upload ke mana-mana.",
    howLong: "Sampai kamu hapus",
  },
  {
    what: "Sebelahan",
    where: "Dienkripsi dulu sebelum dikirim, jadi cuma bisa dibuka lewat linknya.",
    howLong: "Link aktif 24 jam",
  },
  {
    what: "Hajatan",
    where: "Masuk ke album acara kalau tamunya setuju. Yang punya acara bisa hapus kapan aja.",
    howLong: "Album aktif 30 hari",
  },
];

const QUESTIONS = [
  {
    question: "Beneran gratis?",
    answer: "Iya, semua frame dan filternya bisa dipakai gratis. Logo ciiis di bawah foto juga bisa dihapus.",
  },
  {
    question: "Hasilnya bisa dicetak?",
    answer: (
      <>
        Bisa. Pas mau simpan, pilih Cetak. Hasilnya ukuran 4R isi dua strip, tinggal dibawa ke tempat cetak
        foto. <Link href="/photobox-online">Baca cara cetaknya dulu</Link> biar pinggirnya nggak kepotong.
      </>
    ),
  },
  {
    question: "Kenapa kameranya nggak nyala?",
    answer: (
      <>
        Biasanya karena linknya dibuka dari dalam Instagram atau TikTok, atau izin kameranya pernah ditolak.
        Cara mengatasinya ada di <Link href="/bantuan">halaman bantuan</Link>. Kalau buru-buru, pakai foto
        dari galeri juga bisa.
      </>
    ),
  },
  {
    question: "Harus ikut arahan posenya?",
    answer: "Nggak harus. Pilih Gaya bebas kalau mau pose sendiri, fotonya tetap 4 kali.",
  },
  {
    question: "Kenapa namanya Ciiis?",
    answer:
      "Dari “satu, dua, tiga, ciiis!” yang biasa diucapin pas mau difoto. Huruf i-nya ada tiga, kayak orang lagi foto bareng, jadi alamatnya ciiis.id.",
  },
  {
    question: "Kenapa warnanya merah biru?",
    answer:
      "Dari warna latar pas foto. Tahun lahir ganjil pakai merah, genap pakai biru. Warnanya bisa kamu ganti di bagian paling bawah halaman.",
  },
];

const NAMES = { name: "Ciiis", alternateName: ["Ciiis Photobooth", "ciiis.id"], url: SITE_URL };
const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", ...NAMES, inLanguage: "id" },
    {
      "@type": "Organization",
      ...NAMES,
      description: "Photobooth online gratis dari browser HP.",
      logo: `${SITE_URL}/icon-512.png`,
      sameAs: ["https://www.tiktok.com/@ciiis.id", "https://github.com/fazirta/ciiis"],
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />
      <Header tone="split" />
      <main>
        <section className="relative flex min-h-svh flex-col overflow-hidden bg-backdrop pt-18 text-white md:h-svh md:max-h-240 md:min-h-160 md:pt-22">
          <div className="relative z-10 px-5 pt-3 md:pointer-events-none md:px-10 md:pt-[4svh] md:*:pointer-events-auto">
            <h1 className="text-[15.5vw] md:text-[min(7.6vw,14.5svh)]">
              <span className="mb-[.55em] block text-[min(5.2vw,22px)] tracking-tight md:text-[clamp(18px,1.9vw,3.4svh)]">
                Photobooth online gratis
              </span>
              Satu, dua,
              <br />
              tiga, ciiis!
            </h1>
            <p className="mt-4 max-w-88 text-[17px] leading-snug font-semibold text-on-backdrop md:mt-5 md:max-w-92 md:text-lg">
              Langsung dari browser HP, nggak perlu daftar. Pilih tema, ikuti arahan posenya, terus simpan
              hasilnya.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5 md:mt-6">
              <LinkButton href="/foto" variant="light" size="large">
                Mulai foto
              </LinkButton>
              <LinkButton href="/frame" variant="outline" size="large" className="text-on-backdrop">
                Lihat frame
              </LinkButton>
            </div>
          </div>
          <Hero />
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <div className="mb-8 md:mb-12 md:grid md:grid-cols-[1.4fr_1fr] md:items-end md:gap-12">
            <h2 className="text-[13vw] md:text-[min(7vw,104px)]">Bingung mau pose apa?</h2>
            <p className="mt-4 max-w-105 text-lg leading-snug text-charcoal md:mt-0 md:pb-2 md:text-xl">
              Pilih temanya aja. Tiap foto ada arahan pose dan properti yang muncul otomatis, jadi nggak bakal
              mati gaya.
            </p>
          </div>
          <ThemePicker />
        </section>

        <section className="overflow-hidden bg-gray pt-18 pb-10 md:pt-28 md:pb-16">
          <div className="mx-auto mb-10 max-w-360 px-5 md:mb-14 md:flex md:items-end md:justify-between md:gap-12 md:px-10">
            <h2 className="max-w-[9em] text-[13vw] md:text-[min(6.4vw,92px)]">
              Ada {FRAME_LIST.length} frame, gratis semua
            </h2>
            <div className="mt-4 max-w-96 md:mt-0 md:pb-2">
              <p className="text-lg leading-snug text-charcoal">
                Dari struk belanja, spanduk pecel lele, kaleng kerupuk, sampai rapor. Tulisannya bisa kamu
                ganti sendiri.
              </p>
              <p className="mt-3 text-lg leading-snug text-charcoal [&_a]:font-bold [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4">
                Lagi nyari ide foto buat <Link href="/photobooth-bukber">bukber</Link>,{" "}
                <Link href="/photobooth-wisuda">wisuda</Link>,{" "}
                <Link href="/photobooth-ulang-tahun">ulang tahun</Link>,{" "}
                <Link href="/photobooth-nikahan">nikahan</Link>, atau{" "}
                <Link href="/photobooth-halal-bihalal">halal bihalal</Link>? Ada juga.
              </p>
              <LinkButton href="/frame" className="mt-5">
                Lihat semua frame
              </LinkButton>
            </div>
          </div>
          <Clothesline />
        </section>

        <DuoTeaser />
        <EventTable />

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Foto kamu disimpan di mana?</h2>
          <div className="mt-8 md:mt-12">
            {STORAGE.map((item) => (
              <div
                key={item.what}
                className="grid gap-x-10 gap-y-1.5 border-t-2 border-ink py-6 last:border-b-2 md:grid-cols-[1fr_1.3fr_200px] md:items-baseline md:py-8"
              >
                <h3 className="text-[26px] md:text-4xl">{item.what}</h3>
                <p className="max-w-130 text-[17px] text-charcoal md:text-lg">{item.where}</p>
                <p className="font-bold md:text-right">{item.howLong}</p>
              </div>
            ))}
          </div>
          <LinkButton href="/privasi" variant="outline" className="mt-7">
            Baca kebijakan privasi
          </LinkButton>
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

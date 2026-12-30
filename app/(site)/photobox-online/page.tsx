import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { CopyMessage } from "@/components/site/copy-message";
import { Faq } from "@/components/site/faq";
import { LinkButton } from "@/components/ui/button";
import { samplePath } from "@/lib/samples";

export const metadata: Metadata = {
  title: "Photobox online yang bisa dicetak",
  description:
    "Foto pakai photobox online gratis, download file 4R isi dua strip, lalu cetak di tempat cetak foto terdekat. Ada contoh chat buat tempat cetaknya juga.",
  alternates: { canonical: "/photobox-online" },
};

const MESSAGES =
  "Kak, mau cetak foto 4R 1 lembar pakai kertas glossy. Filenya udah ukuran 10,2 x 15,2 cm, tolong jangan di-crop atau dibesarin ya, nanti aku potong sendiri. Makasih kak";

const STEPS = [
  {
    title: "Pilih Cetak",
    content: "Selesai edit, tekan Simpan dan pilih Cetak. Filenya 1200 × 1800 piksel, pas buat ukuran 4R.",
  },
  {
    title: "Kirim sebagai dokumen",
    content:
      "Kalau lewat WhatsApp, kirimnya sebagai Dokumen, jangan dari Galeri. Soalnya kalau dari Galeri fotonya dikompres, hasil cetaknya jadi burem.",
  },
  {
    title: "Potong di tengah",
    content: "Gunting di garis putus-putusnya. Jadinya dua strip, satu buat kamu satu buat temen.",
  },
];

const PAPERS = [
  ["Glossy", "Warnanya paling keluar, tapi gampang kelihatan bekas jari."],
  ["Doff", "Nggak mengkilap. Cocok buat ditempel di jurnal atau ditulisi belakangnya."],
  ["Stiker", "Bisa ditempel di casing HP atau laptop. Nggak semua tempat cetak ada, jadi tanya dulu."],
] as const;

const QUESTIONS = [
  {
    question: "Bedanya photobox sama photobooth apa?",
    answer: "Sama aja. Di Indonesia lebih sering disebut photobox.",
  },
  {
    question: "Bisa cetak sendiri di rumah?",
    answer:
      "Bisa, asal ada kertas foto ukuran 4R (10 × 15 cm). Di pengaturan printer, pilih ukuran itu dengan skala 100%. Kalau ada opsi borderless, nyalakan juga.",
  },
  {
    question: "Kalau cuma mau cetak satu strip?",
    answer:
      "Mending tetap cetak yang 4R, soalnya ukuran kertasnya emang segitu. Strip satunya bisa dikasih ke temen.",
  },
  {
    question: "Harga cetaknya berapa?",
    answer:
      "Tergantung tempatnya, soalnya kami nggak jual jasa cetak. Tanya aja harga cetak foto 4R per lembar.",
  },
];

export default function Page() {
  return (
    <>
      <Header tone="backdrop" />
      <main>
        <section className="overflow-hidden bg-backdrop pt-18 text-white md:pt-22">
          <div className="mx-auto grid max-w-360 gap-10 px-5 pt-3 pb-16 md:grid-cols-[1.25fr_1fr] md:gap-6 md:px-10 md:pt-[4svh] md:pb-24">
            <div>
              <h1 className="text-[15vw] md:text-[min(7.6vw,13.5svh)]">Photobox online yang bisa dicetak</h1>
              <p className="mt-5 max-w-96 text-[17px] leading-snug font-semibold text-on-backdrop md:mt-7 md:text-lg">
                Foto di HP, simpan ukuran 4R, lalu cetak di tempat cetak foto terdekat. Satu lembar isinya dua
                strip.
              </p>
              <LinkButton href="/foto" variant="light" size="large" className="mt-6">
                Mulai foto
              </LinkButton>
            </div>
            <div className="mx-auto w-[72%] max-w-80 md:mt-6 md:mr-6 md:w-full md:max-w-90">
              <div className="grid grid-cols-[1fr_auto] gap-x-2.5">
                <p className="mb-2 flex items-center gap-2 text-[15px] font-bold text-on-backdrop">
                  <span aria-hidden className="h-3 flex-1 border-x-2 border-b-2 border-current" />
                  10,2 cm
                  <span aria-hidden className="h-3 flex-1 border-x-2 border-b-2 border-current" />
                </p>

                <div className="relative col-start-1 row-start-2 flex bg-white shadow-[0_18px_40px_rgb(0_0_0/.3)]">
                  {[0, 1].map((i) => (
                    <Image
                      key={i}
                      src={samplePath("spanduk")}
                      alt={i ? "" : "Contoh lembar 4R berisi dua strip spanduk pecel lele"}
                      width={480}
                      height={1440}
                      sizes="180px"
                      className="h-auto w-1/2"
                    />
                  ))}
                  <span
                    aria-hidden
                    className="absolute inset-y-0 left-1/2 border-l-2 border-dashed border-ink/60"
                  />
                </div>
                <p className="row-start-2 flex flex-col items-center gap-2 text-[15px] font-bold text-on-backdrop">
                  <span aria-hidden className="w-3 flex-1 border-y-2 border-r-2 border-current" />
                  <span className="[writing-mode:vertical-rl]">15,2 cm</span>
                  <span aria-hidden className="w-3 flex-1 border-y-2 border-r-2 border-current" />
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="max-w-[9em] text-[13vw] md:text-[min(6.4vw,92px)]">Cara cetaknya</h2>
          <ol className="mt-9 grid gap-9 md:mt-14 md:grid-cols-3 md:gap-10">
            {STEPS.map((step, i) => (
              <li key={step.title} className="border-t-2 border-ink pt-5">
                <p className="font-heading text-5xl leading-none font-extrabold text-backdrop md:text-7xl">
                  {i + 1}
                </p>
                <h3 className="mt-3 text-[26px] md:text-4xl">{step.title}</h3>
                <p className="mt-2 max-w-100 text-[17px] text-charcoal">{step.content}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-gray">
          <div className="mx-auto grid max-w-360 gap-10 px-5 py-18 md:grid-cols-2 md:items-center md:gap-16 md:px-10 md:py-28">
            <div>
              <h2 className="text-[13vw] md:text-[min(5.4vw,78px)]">Contoh chat ke tempat cetak</h2>
              <p className="mt-4 max-w-105 text-lg leading-snug text-charcoal">
                Mesin cetak sering otomatis memperbesar foto sampai pinggirnya kepotong. Kirim chat ini biar
                aman.
              </p>
            </div>
            <div className="justify-self-end">
              <p className="ml-auto max-w-120 rounded-lg rounded-tr-none bg-[#d5f7ce] px-5 py-4 text-lg leading-snug md:px-7 md:py-6 md:text-[22px]">
                {MESSAGES}
              </p>
              <div className="mt-4 flex justify-end">
                <CopyMessage text={MESSAGES} />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Pilihan kertas</h2>
          <dl className="mt-8 md:mt-12">
            {PAPERS.map(([name, content]) => (
              <div
                key={name}
                className="grid gap-x-10 gap-y-1.5 border-t-2 border-ink py-6 last:border-b-2 md:grid-cols-[1fr_1.6fr] md:items-baseline md:py-8"
              >
                <dt className="font-heading text-[26px] leading-none font-extrabold tracking-tight md:text-4xl">
                  {name}
                </dt>
                <dd className="max-w-150 text-[17px] text-charcoal md:text-lg">{content}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mx-auto grid max-w-360 gap-8 px-5 pb-20 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:pb-34">
          <div>
            <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Sering ditanyain</h2>
            <p className="mt-4 max-w-80 text-lg leading-snug text-charcoal">
              Kamera nggak nyala?{" "}
              <Link href="/bantuan" className="font-bold text-ink underline underline-offset-4">
                Buka bantuan
              </Link>
            </p>
          </div>
          <Faq items={QUESTIONS} />
        </section>
      </main>
      <Footer />
    </>
  );
}

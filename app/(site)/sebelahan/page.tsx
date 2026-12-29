import type { Metadata } from "next";
import Link from "next/link";
import { Drawing } from "@/components/drawing";
import { DuoThemePicker } from "@/components/duo/duo-theme-picker";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Faq } from "@/components/site/faq";
import { LinkButton } from "@/components/ui/button";
import { SITE_URL } from "@/lib/site";
import { duoStripSvg } from "@/lib/art/compose";

export const metadata: Metadata = {
  title: "Foto bareng jarak jauh",
  description:
    "Photobooth buat berdua walau beda kota. Kamu foto duluan, kirim linknya, nanti foto kalian digabung jadi satu strip.",
  alternates: { canonical: "/sebelahan" },
};

const TEXTS = { left: "Rani", right: "Dimas", bottom: "Nanti foto beneran ya" };

const QUESTIONS = [
  {
    question: "Harus online barengan?",
    answer: "Nggak. Kamu bisa foto sekarang, dia nanti malam. Yang penting masih dalam 24 jam.",
  },
  {
    question: "Siapa aja yang bisa lihat fotonya?",
    answer: (
      <>
        Cuma orang yang punya linknya, jadi jangan disebar ke grup ya. Fotonya dienkripsi, kami juga nggak
        bisa buka. Lengkapnya ada di <Link href="/privasi">halaman privasi</Link>.
      </>
    ),
  },
  {
    question: "Kenapa linknya cuma berlaku 24 jam?",
    answer:
      "Biar fotonya nggak kelamaan disimpan di server. Jadi begitu selesai langsung simpan aja, soalnya link yang udah lewat nggak bisa dibuka lagi.",
  },
  {
    question: "Kalau salah pose bisa diulang?",
    answer:
      "Bisa, ada tombol foto ulang di halaman hasilnya. Mau diulang berapa kali juga boleh, asal linknya masih aktif.",
  },
  {
    question: "Bisa lebih dari dua orang?",
    answer:
      "Bisa, tiap sisi boleh diisi rame-rame. Misalnya kamu sama keluarga di Solo, sisi satunya keluarga di Medan.",
  },
];

export default function Page() {
  const halfStrip = duoStripSvg("payung", TEXTS, "left");
  const whole = duoStripSvg("payung", TEXTS);
  const site = SITE_URL.replace(/^https?:\/\//, "");
  return (
    <>
      <Header tone="split" />
      <main>
        <section className="relative flex flex-col overflow-hidden bg-backdrop pt-18 text-white md:h-svh md:max-h-240 md:min-h-160 md:pt-22">
          <span aria-hidden className="absolute inset-y-0 right-0 w-1/2 bg-opposite" />
          <div className="relative z-10 px-5 pt-3 md:px-10 md:pt-[2svh]">
            <h1 className="text-[14.5vw] md:grid md:grid-cols-2 md:gap-[0.24em] md:text-[min(7.6vw,14svh)]">
              <span className="md:text-right">Foto bareng</span> <span>jarak jauh</span>
            </h1>
          </div>
          <p className="relative z-10 mt-3 max-w-96 px-5 text-[19px] leading-snug font-bold md:absolute md:bottom-10 md:left-10 md:max-w-66 md:px-0 md:text-lg md:font-semibold md:text-on-backdrop">
            Kamu foto duluan, terus kirim linknya ke dia. Nanti foto kalian digabung jadi satu.
          </p>
          <DuoThemePicker />
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="max-w-[10em] text-[13vw] md:text-[min(6.4vw,92px)]">Cara kerjanya</h2>
          <ol className="mt-10 grid gap-14 md:mt-16 md:grid-cols-3 md:gap-10">
            <li className="flex min-w-0 flex-col">
              <div className="grid aspect-4/3 justify-items-center overflow-hidden bg-gray pt-7 md:aspect-square md:pt-10">
                <div className="flex h-0 w-[80%]">
                  <Drawing
                    box="0 0 200 600"
                    content={halfStrip.content}
                    className="block h-auto w-1/2 self-start"
                  />
                  <span className="aspect-1/3 w-1/2 self-start border-2 border-l-0 border-dashed border-silver" />
                </div>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Kamu foto duluan</h3>
              <p className="mt-2 max-w-100 text-[17px] text-charcoal">
                Pilih tema, lalu foto 4 kali. Di layar ada contoh posenya, tinggal ditiru.
              </p>
            </li>
            <li className="flex min-w-0 flex-col">
              <div className="grid aspect-4/3 content-center gap-2.5 overflow-hidden bg-gray px-7 md:aspect-square md:px-10">
                <div className="ml-auto max-w-72 rounded-lg rounded-tr-none bg-[#d5f7ce] px-4 py-3 text-[17px] leading-snug">
                  aku udah foto nih, sekarang giliran kamu ya
                  <span className="mt-1 block truncate text-blue-dark underline">{site}/s/k7mp4r2wxd</span>
                </div>
                <div className="mr-auto rounded-lg rounded-tl-none bg-white px-4 py-3 text-[17px] leading-snug">
                  bentar mandi dulu 😭
                </div>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Kirim linknya</h3>
              <p className="mt-2 max-w-100 text-[17px] text-charcoal">
                Bisa lewat WhatsApp, DM, atau apa aja. Cuma yang punya link yang bisa buka.
              </p>
            </li>
            <li className="flex min-w-0 flex-col">
              <div className="grid aspect-4/3 justify-items-center overflow-hidden bg-gray pt-7 md:aspect-square md:pt-10">
                <div className="h-0 w-[80%]">
                  <Drawing
                    box={`0 0 ${whole.w} ${whole.h}`}
                    content={whole.content}
                    title="Contoh hasil foto Rani dan Dimas di bawah satu payung"
                    className="block h-auto w-full"
                  />
                </div>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Dia lanjut foto</h3>
              <p className="mt-2 max-w-100 text-[17px] text-charcoal">
                Foto kamu kelihatan di kameranya, jadi posenya gampang disamain. Habis itu hasilnya bisa
                disimpan di HP masing-masing.
              </p>
            </li>
          </ol>
        </section>

        <section className="mx-auto grid max-w-360 gap-8 px-5 pb-20 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:pb-34">
          <div>
            <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Sering ditanyain</h2>
            <LinkButton href="/sebelahan/foto" size="large" className="mt-6">
              Mulai foto berdua
            </LinkButton>
          </div>
          <Faq items={QUESTIONS} />
        </section>
      </main>
      <Footer />
    </>
  );
}

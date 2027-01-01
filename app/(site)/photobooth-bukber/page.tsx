import type { Metadata } from "next";
import Link from "next/link";
import { SceneSvg } from "@/components/drawing";
import { FrameRow } from "@/components/frame/frame-row";
import { CopyMessage } from "@/components/site/copy-message";
import { Faq } from "@/components/site/faq";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { LinkButton } from "@/components/ui/button";
import { THEMES } from "@/lib/themes";

export const metadata: Metadata = {
  title: "Photobooth online buat bukber",
  description:
    "Foto bukber gratis langsung dari HP. Ada pose nunggu magrib sampai lihat total bayar, frame yang tulisannya bisa diganti, dan satu album buat semua meja.",
  alternates: { canonical: "/photobooth-bukber" },
};

const EVENING = [
  { time: "17.30", sky: "#FFB15E" },
  { time: "18.10", sky: "#F0603A" },
  { time: "18.45", sky: "#8A2F6B" },
  { time: "20.00", sky: "#3A4796" },
];

const TIPS = [
  {
    title: "Sandarin HP ke botol",
    text: "Pilih hitung mundur 10 detik, jadi yang pasang HP masih sempat balik ke kursinya.",
  },
  {
    title: "Nyalakan Flash layar",
    text: "Tempat makan biasanya remang. Kalau pakai kamera depan, layar HP bisa dibikin putih terang buat nerangin muka.",
  },
  {
    title: "Boleh dicicil",
    text: "Mau foto di jam aslinya? Pakai kamera HP dulu sepanjang acara, nanti keempat fotonya tinggal dipilih dari galeri.",
  },
];

const MESSAGE =
  "Guys, nanti pas bukber foto di sini ya: [link acara]. Semeja cukup pakai satu HP. Habis foto klik Kirim ke album, biar semuanya ngumpul di satu tempat.";

const QUESTIONS = [
  {
    question: "Muat berapa orang?",
    answer:
      "Kalau HP-nya dipegang, enaknya empat atau lima orang. Lebih dari itu mending HP-nya disandarin agak jauh, atau fotonya gantian per meja.",
  },
  {
    question: "Kalau ada yang nggak bisa datang?",
    answer: (
      <>
        Ajak lewat <Link href="/sebelahan">Sebelahan</Link>. Kamu foto duluan, kirim linknya ke dia, terus
        fotonya digabung jadi satu strip.
      </>
    ),
  },
  {
    question: "Bisa buat sahur atau halalbihalal juga?",
    answer: (
      <>
        Bisa. Judul di <Link href="/frame/bukber">frame Bukber</Link> bisa diganti jadi SAHUR. Buat
        halalbihalal ada <Link href="/frame/halalbihalal">frame Halal bihalal</Link> (atau{" "}
        <Link href="/frame/lebaran">frame Lebaran</Link> kalau dipakai pas hari raya), buat di jalan ada{" "}
        <Link href="/frame/mudik">Karcis mudik</Link>.
      </>
    ),
  },
  {
    question: "Gimana cara kirim hasilnya ke grup?",
    answer:
      "Habis edit, klik Simpan, pilih Strip, terus kirim ke grup WhatsApp. Kalau mau dijadiin status, pilih ukuran Story.",
  },
];

export default function Page() {
  const { scenes, crew } = THEMES.bukber;
  return (
    <>
      <Header tone="night" />
      <main>
        <section className="bg-night pt-18 text-white md:pt-22">
          <div className="mx-auto max-w-360 px-5 pt-3 pb-7 md:grid md:grid-cols-[1.5fr_1fr] md:items-end md:gap-10 md:px-10 md:pt-[4svh] md:pb-16">
            <h1 className="max-w-[6em] text-[15.5vw] md:text-[min(9vw,17svh)]">Photobooth buat bukber</h1>
            <div className="mt-5 md:mt-0 md:pb-3">
              <p className="max-w-96 text-[17px] leading-snug font-semibold md:text-xl">
                Mumpung akhirnya pada datang. Buka di browser HP, foto 4 kali, terus kirim stripnya ke grup.
              </p>
              <LinkButton
                href="/foto/kamera?theme=bukber"
                variant="yellow"
                size="large"
                className="mt-5 md:mt-6"
              >
                Mulai foto bukber
              </LinkButton>
            </div>
          </div>
          <ol className="grid grid-cols-2 md:grid-cols-4">
            {EVENING.map(({ time, sky }, i) => (
              <li key={time} className="flex flex-col">
                <div className="flex-1 px-5 pt-5 pb-4 md:px-10 md:pt-0 md:pb-5">
                  <p className="font-heading text-4xl leading-none font-extrabold tracking-tight tabular-nums md:text-6xl">
                    {time}
                  </p>
                  <p className="mt-1.5 text-base leading-snug font-semibold md:text-xl">{scenes[i].prompt}</p>
                </div>
                <SceneSvg
                  w={176}
                  h={140}
                  crew={crew}
                  pose={scenes[i].poses}
                  bg={sky}
                  prop={scenes[i].prop}
                  title={`Contoh pose ${scenes[i].prompt}`}
                />
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="max-w-[9em] text-[13vw] md:text-[min(6.4vw,92px)]">Biar fotonya bagus</h2>
          <ul className="mt-9 grid gap-9 md:mt-14 md:grid-cols-3 md:gap-10">
            {TIPS.map((tip) => (
              <li key={tip.title} className="border-t-2 border-ink pt-5">
                <h3 className="text-[26px] md:text-4xl">{tip.title}</h3>
                <p className="mt-3 max-w-100 text-[17px] text-charcoal">{tip.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-gray">
          <div className="mx-auto grid max-w-360 gap-10 px-5 py-18 md:grid-cols-2 md:items-center md:gap-16 md:px-10 md:py-28">
            <div>
              <h2 className="text-[13vw] md:text-[min(5.4vw,78px)]">Kumpulin foto dari semua meja</h2>
              <p className="mt-4 max-w-110 text-lg leading-snug text-charcoal">
                Buat acara di Hajatan, terus kirim linknya ke grup. Tiap meja foto dari HP masing-masing dan
                hasilnya masuk ke satu album yang bisa dibuka bareng.
              </p>
              <LinkButton href="/hajatan/buat" size="large" className="mt-6">
                Buat acara
              </LinkButton>
            </div>
            <div className="justify-self-end">
              <p className="ml-auto max-w-120 rounded-lg rounded-tr-none bg-[#d5f7ce] px-5 py-4 text-lg leading-snug md:px-7 md:py-6 md:text-[22px]">
                {MESSAGE}
              </p>
              <div className="mt-4 flex justify-end">
                <CopyMessage text={MESSAGE} />
              </div>
            </div>
          </div>
        </section>

        <section className="py-18 md:py-30">
          <div className="mx-auto max-w-360">
            <h2 className="px-5 text-[13vw] md:px-10 md:text-[min(6.4vw,92px)]">Frame buat bukber</h2>
            <div className="mt-8 md:mt-14">
              <FrameRow
                items={[
                  ["bukber", "Tulis udah berapa bulan jadi wacana."],
                  ["struk", "Tulis siapa yang akhirnya bayar."],
                  ["spanduk", "Kalau bukanya di tenda pinggir jalan."],
                  ["kaleng", "Buat yang dari tadi cuma makan kerupuk."],
                  ["grup", "Buat bukber di rumah bareng sepupu."],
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

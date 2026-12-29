import type { Metadata } from "next";
import { Drawing } from "@/components/drawing";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Faq } from "@/components/site/faq";
import { LinkButton } from "@/components/ui/button";
import { DUO_THEMES, type DuoThemeId } from "@/lib/themes";
import { duoStripSvg } from "@/lib/art/compose";

export const metadata: Metadata = {
  title: "Photobooth LDR online gratis",
  description:
    "Photobooth online buat yang lagi LDR. Fotonya gantian lewat satu link, nanti digabung jadi satu strip berdua. Gratis, tanpa aplikasi.",
  alternates: { canonical: "/photobooth-ldr" },
};

const STORIES = [
  {
    wib: "21.10",
    cet: "15.10",
    rani: "Foto duluan sebelum tidur",
    dimas: "Lagi di kampus",
  },
  {
    wib: "21.14",
    cet: "15.14",
    rani: "Kirim link ke WA",
    dimas: "Baca chat dari Rani",
  },
  { wib: "23.00", cet: "17.00", rani: "Tidur", dimas: "Pulang kuliah" },
  {
    wib: "02.40",
    cet: "20.40",
    rani: "Masih tidur",
    dimas: "Lanjut foto di rumah",
  },
  { wib: "06.05", cet: "00.05", rani: "Bangun, fotonya udah jadi", dimas: "Siap-siap tidur" },
];

const EXAMPLES: Record<
  DuoThemeId,
  { text: { left: string; right: string; bottom: string }; suggestion: string }
> = {
  kangen: {
    text: { left: "Bandung", right: "Rotterdam", bottom: "Beda 6 jam" },
    suggestion: "Buat yang baru mulai LDR",
  },
  payung: {
    text: { left: "Bogor", right: "Surabaya", bottom: "Malmingan online dulu" },
    suggestion: "Buat yang batal ketemu pas weekend",
  },
  ngopi: {
    text: { left: "Medan", right: "Jogja", bottom: "Kangen ngopi bareng" },
    suggestion: "Buat temen lama yang udah beda kota",
  },
  adu: {
    text: { left: "Kakak", right: "Adik", bottom: "Skor sementara 1-1" },
    suggestion: "Buat kakak adik yang lagi jauhan",
  },
};

const QUESTIONS = [
  {
    question: "Bedanya apa sama foto lewat video call?",
    answer:
      "Kalau lewat video call, gambarnya sering pecah dan jamnya harus sama. Di sini fotonya gantian pakai kamera HP masing-masing, jadi hasilnya lebih jernih.",
  },
  {
    question: "Dia harus daftar juga?",
    answer: "Nggak perlu. Dia tinggal buka link dari kamu dan langsung foto.",
  },
  {
    question: "Kalau dia baru bisa besok?",
    answer:
      "Linknya berlaku 24 jam sejak kamu kirim. Kalau kira-kira nggak keburu, mending kamu fotonya besok aja.",
  },
  {
    question: "Fotonya aman nggak?",
    answer:
      "Aman. Fotonya dienkripsi sebelum dikirim dan cuma bisa dibuka lewat linknya. Linknya mati setelah 24 jam, terus filenya dihapus otomatis.",
  },
];

const TimeCell = ({ time, content, right }: { time: string; content: string; right?: boolean }) => (
  <div className={right ? "pl-4 md:pl-10" : "pr-4 text-right md:pr-10"}>
    <p className="font-heading text-[9vw] leading-none font-extrabold tracking-tight tabular-nums md:text-6xl">
      {time}
    </p>
    <p className="mt-2 text-[16px] leading-snug font-semibold md:text-xl">{content}</p>
  </div>
);

export default function Page() {
  return (
    <>
      <Header tone="split" />
      <main>
        <section className="relative overflow-hidden bg-backdrop pt-18 pb-18 text-white md:pt-22 md:pb-28">
          <span aria-hidden className="absolute inset-y-0 right-0 w-1/2 bg-opposite" />
          <div className="relative px-5 pt-3 md:px-10 md:pt-[3svh]">
            <h1 className="mx-auto max-w-[7em] text-center text-[14.5vw] md:text-[min(8vw,14svh)]">
              Photobooth buat yang LDR
            </h1>
            <div className="mt-6 flex justify-center">
              <LinkButton href="/sebelahan/foto" variant="yellow" size="large">
                Mulai foto berdua
              </LinkButton>
            </div>
            <div className="mx-auto mt-14 max-w-300 md:mt-20">
              <div className="grid grid-cols-2 text-[15px] font-bold md:text-lg">
                <p className="pr-4 text-right text-on-backdrop md:pr-10">Rani di Bandung</p>
                <p className="pl-4 text-on-opposite md:pl-10">Dimas di Rotterdam</p>
              </div>
              <ol className="mt-5 grid gap-9 md:mt-8 md:gap-12">
                {STORIES.map((story) => (
                  <li key={story.wib} className="grid grid-cols-2">
                    <div className="text-on-backdrop">
                      <TimeCell time={story.wib} content={story.rani} />
                    </div>
                    <div className="text-on-opposite">
                      <TimeCell time={story.cet} content={story.dimas} right />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="bg-gray">
          <div className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-28">
            <div className="md:grid md:grid-cols-[1.4fr_1fr] md:items-end md:gap-12">
              <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Pilih temanya</h2>
              <p className="mt-4 max-w-105 text-lg leading-snug text-charcoal md:mt-0 md:pb-2">
                Posenya dibuat berpasangan, jadi pas digabung kelihatan kayak foto di tempat yang sama.
              </p>
            </div>
            <ul className="mt-9 grid grid-cols-2 gap-x-5 gap-y-10 md:mt-14 md:grid-cols-4 md:gap-8">
              {(Object.keys(EXAMPLES) as DuoThemeId[]).map((id) => {
                const strip = duoStripSvg(id, EXAMPLES[id].text);
                return (
                  <li key={id}>
                    <Drawing
                      box={`0 0 ${strip.w} ${strip.h}`}
                      content={strip.content}
                      title={`Contoh strip tema ${DUO_THEMES[id].name}`}
                      className="block h-auto w-full"
                    />
                    <h3 className="mt-4 text-2xl md:text-3xl">{DUO_THEMES[id].name}</h3>
                    <p className="mt-1.5 text-[16px] leading-snug text-charcoal">{EXAMPLES[id].suggestion}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="mx-auto grid max-w-360 gap-8 px-5 py-18 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:py-30">
          <div>
            <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Sering ditanyain</h2>
            <LinkButton href="/sebelahan" variant="outline" className="mt-6">
              Lihat cara kerjanya
            </LinkButton>
          </div>
          <Faq items={QUESTIONS} />
        </section>
      </main>
      <Footer />
    </>
  );
}

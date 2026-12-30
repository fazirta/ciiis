import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Drawing } from "@/components/drawing";
import { CopyMessage } from "@/components/site/copy-message";
import { Faq } from "@/components/site/faq";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { LinkButton } from "@/components/ui/button";
import { CARD_SIZE, HEADLINES, tableCard } from "@/lib/art/cards";
import { FLOOR_PLAN_BOX, floorPlan } from "@/lib/art/floor-plan";
import { EVENT_DAYS, MAX_STRIPS } from "@/lib/event";
import { FRAMES } from "@/lib/frames";
import { samplePath } from "@/lib/samples";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Photobooth nikahan pakai QR, gratis",
  description:
    "Tamu scan QR di meja, foto dari HP masing-masing, hasilnya masuk ke satu album. Ada jadwal persiapan, denah taruh kartu, dan contoh teks buat MC.",
  alternates: { canonical: "/photobooth-nikahan" },
};

const SCHEDULE = [
  {
    day: "H-7",
    title: "Buat acaranya",
    text: `Isi nama berdua, tempat, sama tanggalnya. Albumnya aktif ${EVENT_DAYS} hari sejak dibuat, jadi jangan kecepetan. Simpan juga link adminnya, soalnya cuma dari situ kamu bisa hapus foto.`,
  },
  {
    day: "H-3",
    title: "Cetak kartu QR",
    text: "Satu lembar A4 isinya 4 kartu. Buat 20 meja berarti 5 lembar, lebihin satu buat cadangan.",
  },
  {
    day: "H-1",
    title: "Coba dulu",
    text: "Scan pakai HP kamu sama HP orang lain, terus kirim satu foto. Kalau udah muncul di album, hapus lagi aja.",
  },
  {
    day: "Hari H",
    title: "Titip ke panitia",
    text: "Kartunya ditaruh sebelum tamu datang. Minta tolong sepupu atau panitia, kamu nggak usah keliling.",
  },
  {
    day: "H+1",
    title: "Download albumnya",
    text: "Foto dan ucapan dari semua tamu bisa diambil sekaligus jadi satu ZIP. Habis itu baru dibagi ke keluarga.",
  },
];

const SPOTS = [
  { name: "Meja tamu", text: "Tamu antre buat ngisi buku tamu, jadi sempat scan dulu." },
  { name: "Meja makan", text: "Orangnya lagi duduk dan HP-nya udah di tangan. Satu kartu per meja cukup." },
  { name: "Antrean salaman", text: "Berdirinya lama. Tempel yang satu halaman penuh biar kebaca dari jauh." },
  { name: "Meja suvenir", text: "Kesempatan terakhir buat yang dari tadi kelupaan." },
];

const ANNOUNCEMENT =
  "Bapak, Ibu, dan teman-teman semua, di setiap meja ada kartu dengan kode QR. Silakan scan pakai kamera HP, foto bareng, lalu kirim ke album Rani dan Dimas. Boleh sekalian tulis ucapannya. Tidak perlu install aplikasi.";

const COMPARISON = [
  ["Biaya", "Bayar ke vendor", "Gratis"],
  ["Tempat", "Perlu satu sudut dan listrik", "Kartu di meja"],
  ["Antrean", "Gantian di satu alat", "Barengan dari HP masing-masing"],
  ["Cetak foto", "Langsung jadi di tempat", "Cetak sendiri habis acara"],
  ["Yang jaga", "Ada operatornya", "Nggak ada, tamu jalan sendiri"],
];

const QUESTIONS = [
  {
    question: "Tamu yang udah sepuh gimana?",
    answer:
      "Minta tolong yang muda di mejanya. Satu HP bisa dipakai gantian, jadi habis kirim tinggal foto lagi sama orang berikutnya.",
  },
  {
    question: "Kalau tamunya 500 orang?",
    answer: `Satu acara muat ${MAX_STRIPS} strip, dan satu strip bisa diisi serombongan. Kalau khawatir kurang, bikin dua acara, misalnya satu buat keluarga dan satu buat temen.`,
  },
  {
    question: "Warnanya bisa disamain sama dekorasi?",
    answer: (
      <>
        Bisa. <Link href="/frame/hajatan">Frame Hajatan</Link> punya {FRAMES.hajatan.colors.length} warna, dan
        kartu QR-nya bisa ikut warna frame. Kalau mau yang tanpa janur, ada{" "}
        <Link href="/frame/bunga">Bunga</Link> sama <Link href="/frame/polos">Polos</Link>.
      </>
    ),
  },
  {
    question: "Bagus nggak kalau dicetak?",
    answer:
      "Bagus. Strip di album panjangnya 2400 piksel, cukup tajam buat dicetak ukuran 5 × 15 cm dan ditempel di buku tamu.",
  },
  {
    question: "Bisa buat lamaran atau akad aja?",
    answer: "Bisa. Nama acaranya bebas, dan jumlah tamunya nggak ada minimalnya.",
  },
];

export default function Page() {
  const card = (paper: string, text: string) =>
    tableCard({
      link: `${SITE_URL}/hajatan`,
      headline: HEADLINES[1],
      name: "Rani & Dimas",
      details: "Bandung, 12 Juni 2027",
      paper,
      text,
      count: 3,
    });
  return (
    <>
      <Header tone="ivory" />
      <main>
        <section className="overflow-hidden bg-ivory pt-18 text-maroon md:pt-22">
          <div className="mx-auto grid max-w-360 gap-10 px-5 pt-3 md:grid-cols-[1.2fr_1fr] md:gap-6 md:px-10 md:pt-[4svh]">
            <div className="md:pb-24">
              <h1 className="text-[15vw] md:text-[min(7.6vw,14svh)]">Photobooth nikahan pakai QR</h1>
              <p className="mt-5 max-w-105 text-[17px] leading-snug font-semibold md:mt-7 md:text-xl">
                Nggak perlu sewa alat. Tamu scan kartu di meja, foto dari HP masing-masing, dan hasilnya masuk
                ke album kalian.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5 md:mt-7">
                <LinkButton href="/hajatan/buat" size="large">
                  Buat acara
                </LinkButton>
                <LinkButton href="/hajatan" variant="outline" size="large">
                  Lihat cara kerjanya
                </LinkButton>
              </div>
            </div>
            <div className="relative h-96 md:h-auto md:min-h-140">
              <Drawing
                box={`0 0 ${CARD_SIZE.w} ${CARD_SIZE.h}`}
                content={card("#7A2230", "#FFF7DF")}
                className="absolute top-[14%] right-[2%] h-[78%] w-auto rotate-10 shadow-[0_14px_34px_rgb(122_34_48/.25)] md:top-[8%] md:h-[74%]"
              />
              <Image
                src={samplePath("hajatan")}
                alt="Strip foto nikahan Rani & Dimas dengan hiasan janur kuning"
                width={480}
                height={1440}
                loading="eager"
                sizes="(min-width: 48rem) 220px, 140px"
                className="absolute top-[4%] left-[2%] h-[118%] w-auto -rotate-8 shadow-[0_14px_34px_rgb(122_34_48/.25)] md:top-[2%] md:left-[4%] md:h-[112%]"
              />
              <Drawing
                box={`0 0 ${CARD_SIZE.w} ${CARD_SIZE.h}`}
                content={card("#FFC414", "#141414")}
                title="Contoh kartu QR buat meja tamu"
                className="absolute top-[22%] left-[26%] h-[84%] w-auto -rotate-2 shadow-[0_18px_40px_rgb(122_34_48/.3)] md:top-[26%] md:left-[30%] md:h-[78%]"
              />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="max-w-[11em] text-[13vw] md:text-[min(6.4vw,92px)]">
            Siapin dari seminggu sebelumnya
          </h2>
          <ol className="mt-9 md:mt-14">
            {SCHEDULE.map((step) => (
              <li
                key={step.day}
                className="grid gap-x-10 border-t-2 border-ink py-6 last:border-b-2 md:grid-cols-[1fr_1.1fr_1.9fr] md:items-baseline md:py-8"
              >
                <p className="font-heading text-5xl leading-none font-extrabold tracking-tight text-maroon md:text-7xl">
                  {step.day}
                </p>
                <h3 className="mt-3 text-[26px] md:mt-0 md:text-4xl">{step.title}</h3>
                <p className="mt-2 max-w-150 text-[17px] text-charcoal md:mt-0 md:text-lg">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-maroon text-ivory">
          <div className="mx-auto grid max-w-360 gap-10 px-5 py-18 md:grid-cols-[1.15fr_1fr] md:items-center md:gap-16 md:px-10 md:py-28">
            <Drawing
              box={FLOOR_PLAN_BOX}
              content={floorPlan()}
              title="Denah gedung dengan empat tempat buat naruh kartu QR"
              className="order-2 block h-auto w-full md:order-none"
            />
            <div>
              <h2 className="text-[13vw] md:text-[min(5.4vw,78px)]">Kartunya ditaruh di mana?</h2>
              <ol className="mt-7 grid gap-5 md:mt-9">
                {SPOTS.map((spot, i) => (
                  <li key={spot.name} className="grid grid-cols-[auto_1fr] gap-x-4">
                    <span className="grid size-9 place-items-center rounded-full bg-yellow font-heading text-xl font-extrabold text-maroon">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="pt-1.5 text-2xl">{spot.name}</h3>
                      <p className="mt-1 max-w-105 text-[17px] leading-snug">{spot.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="bg-gray">
          <div className="mx-auto grid max-w-360 gap-10 px-5 py-18 md:grid-cols-2 md:items-center md:gap-16 md:px-10 md:py-28">
            <div>
              <h2 className="text-[13vw] md:text-[min(5.4vw,78px)]">Contoh teks buat MC</h2>
              <p className="mt-4 max-w-105 text-lg leading-snug text-charcoal">
                Minta dibacain dua kali, pas acara mulai sama pas orang-orang lagi makan. Jangan lupa ganti
                namanya.
              </p>
            </div>
            <div>
              <p className="-rotate-1 bg-white px-6 py-7 font-heading text-[22px] leading-[1.3] font-bold shadow-[0_10px_26px_rgb(20_20_20/.14)] md:px-10 md:py-10 md:text-[28px]">
                {ANNOUNCEMENT}
              </p>
              <div className="mt-7">
                <CopyMessage text={ANNOUNCEMENT} name="teks" />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <div className="md:grid md:grid-cols-[1.4fr_1fr] md:items-end md:gap-12">
            <h2 className="max-w-[10em] text-[13vw] md:text-[min(6.4vw,92px)]">
              Sewa photobooth atau pakai QR?
            </h2>
            <p className="mt-4 max-w-105 text-lg leading-snug text-charcoal md:mt-0 md:pb-2">
              Kalau maunya tamu pulang bawa hasil cetak, sewa photobooth tetap lebih pas. Dipakai dua-duanya
              juga bisa.
            </p>
          </div>
          <table className="mt-9 w-full table-fixed border-collapse text-left md:mt-14">
            <thead>
              <tr className="align-bottom font-heading text-lg leading-tight md:text-3xl">
                <td className="w-[24%] md:w-[28%]" />
                <th scope="col" className="pr-3 pb-4 font-extrabold tracking-tight">
                  Sewa photobooth
                </th>
                <th scope="col" className="pb-4 font-extrabold tracking-tight">
                  QR dari Ciiis
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map(([topic, rental, qr]) => (
                <tr
                  key={topic}
                  className="border-t-2 border-ink align-top text-[15px] leading-snug md:text-lg"
                >
                  <th scope="row" className="py-4 pr-3 font-bold md:py-6">
                    {topic}
                  </th>
                  <td className="py-4 pr-3 text-charcoal md:py-6">{rental}</td>
                  <td className="py-4 font-bold md:py-6">{qr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mx-auto grid max-w-360 gap-8 px-5 pb-20 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:pb-34">
          <div>
            <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Sering ditanyain</h2>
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

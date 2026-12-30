import type { Metadata } from "next";
import Link from "next/link";
import { Drawing } from "@/components/drawing";
import { FrameRow } from "@/components/frame/frame-row";
import { Faq } from "@/components/site/faq";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { LinkButton } from "@/components/ui/button";
import { C, SKIN } from "@/lib/art/base";
import { frameStripSvg } from "@/lib/art/compose";
import { composeCrew, person } from "@/lib/art/people";
import { EVENT_DAYS } from "@/lib/event";
import { THEMES } from "@/lib/themes";

export const metadata: Metadata = {
  title: "Photobooth online buat ulang tahun",
  description:
    "Frame ulang tahun gratis, nama dan umurnya bisa diganti. Ada pose tiup lilin, dan temen yang jauh bisa ikut kirim foto sama ucapan.",
  alternates: { canonical: "/photobooth-ulang-tahun" },
};

const PEOPLE = [
  {
    name: "Anak kecil",
    tip: "Pasang hitung mundur 3 detik sama Foto otomatis. Jangan kelamaan, dia keburu kabur.",
    strip: frameStripSvg("anak", "ultah", {
      color: "sky",
      crew: [
        { style: "hijab", accessory: "#F4F1EA", shirt: "#2B3A55", skin: SKIN.b },
        { style: "curly", shirt: C.yellow, skin: SKIN.b, small: true },
        { style: "short", glasses: true, shirt: "#F4F1EA", skin: SKIN.c },
      ],
      texts: { name: "NAUFAL", age: "Umur: 5 tahun", wish: "Kadonya dibuka bareng" },
    }),
  },
  {
    name: "Sahabat",
    tip: "Pose pertamanya pura-pura nggak tahu. Siapa tahu dia beneran ngira kalian lupa.",
    strip: frameStripSvg("sahabat", "ultah", {
      color: "pink",
      texts: { name: "NADIA", age: "Umur: 17 lagi", wish: "Traktirannya ditunggu" },
    }),
  },
  {
    name: "Orang tua",
    tip: "Cetak yang ini, terus kasih pigura. Biasanya langsung dipajang di ruang tamu.",
    strip: frameStripSvg("ortu", "ultah", {
      color: "yellow",
      crew: [
        { style: "ponytail", accessory: C.red, shirt: "#F4F1EA", skin: SKIN.b },
        { style: "short", shirt: "#2F6B4F", skin: SKIN.c, motif: "buttoned", hair: "#8B9097" },
        { style: "hijab", accessory: "#F2B8C6", shirt: "#7A2230", skin: SKIN.b },
      ],
      texts: { name: "BAPAK", age: "Umur: 50, masih kuat", wish: "Sehat terus ya, Pak" },
    }),
  },
  {
    name: "Diri sendiri",
    tip: "Ganti temanya jadi Sendirian. Nggak usah nunggu ada yang motoin.",
    strip: frameStripSvg("sendiri", "ultah", {
      color: "pink",
      theme: "sendiri",
      texts: { name: "AKU", age: "Umur: rahasia", wish: "Kuenya nggak dibagi" },
    }),
  },
];

const STEPS = [
  {
    title: "Buat acaranya",
    text: "Buka Hajatan, isi pakai nama dia, terus pilih frame Ulang tahun.",
  },
  {
    title: "Kirim ke temen-temennya",
    text: "Mereka foto dari rumah masing-masing, sekalian nulis ucapan. Jangan dikirim ke grup yang ada dia.",
  },
  {
    title: "Buka pas hari H",
    text: "Tampilin albumnya di TV, atau download semuanya terus kirim ke dia.",
  },
];

const QUESTIONS = [
  {
    question: "Posenya apa aja?",
    answer:
      "Pura-pura nggak tahu, tiup lilin, kena krim, terus dapat kado. Kalau nggak mau ikut arahan, pilih Gaya bebas.",
  },
  {
    question: "Yang ulang tahun lagi di luar kota, gimana?",
    answer: (
      <>
        Foto berdua lewat <Link href="/sebelahan">Sebelahan</Link>. Kamu foto duluan, dia lanjut dari HP-nya,
        nanti jadi satu strip.
      </>
    ),
  },
  {
    question: "Bisa dijadiin kado?",
    answer: (
      <>
        Bisa. Cetak ukuran 4R, gunting jadi dua, terus selipin di kartu ucapan.{" "}
        <Link href="/photobox-online">Cara cetaknya di sini</Link>. Kalau mau yang kepakai setahun, coba{" "}
        <Link href="/frame/kalender">frame Kalender</Link> dan pilih bulan ulang tahunnya.
      </>
    ),
  },
  {
    question: "Album ucapannya bisa dibuka sampai kapan?",
    answer: `${EVENT_DAYS} hari sejak acaranya dibuat. Download dulu sebelum lewat, foto sama ucapannya jadi satu file ZIP.`,
  },
];

const FLAG_COLORS = [C.red, "#FFFFFF", C.blue, C.green];
const bunting = Array.from({ length: 21 }, (_, i) => {
  const t = (i + 0.5) / 21;
  const y = 10 + 46 * Math.sin(((t * 3) % 1) * Math.PI);
  return `<path d="M-19 0H19L0 36Z" transform="translate(${Math.round(t * 1440)} ${Math.round(y)})" fill="${FLAG_COLORS[i % 4]}"/>`;
}).join("");
const BUNTING = `<path d="M0 10Q240 102 480 10Q720 102 960 10Q1200 102 1440 10" fill="none" stroke="${C.ink}" stroke-width="3"/>${bunting}`;

function Party() {
  const { crew, scenes } = THEMES.ultah;
  const people = composeCrew({ w: 176, h: 120, crew, pose: scenes[1].poses });
  return (
    <Drawing
      box="0 0 176 120"
      content={
        people.map((p) => person({ ...p.person, x: p.x, y: p.y, s: p.s, r: p.r })).join("") +
        scenes[1].prop(176)
      }
      title="Tiga orang niup lilin di kue ulang tahun"
      className="alive block h-auto w-full overflow-visible"
    />
  );
}

export default function Page() {
  return (
    <>
      <Header tone="yellow" />
      <main>
        <section className="relative overflow-hidden bg-yellow pt-18 md:pt-22">
          <Drawing
            box="0 0 1440 100"
            content={BUNTING}
            preserveAspectRatio="xMidYMin slice"
            className="h-16 w-full md:h-auto"
          />
          <div className="px-5 pt-5 md:pt-6 md:text-center">
            <h1 className="max-w-[8em] text-[15.5vw] md:mx-auto md:text-[min(7.6vw,13svh)]">
              Photobooth buat ulang tahun
            </h1>
            <p className="mt-4 max-w-100 text-[17px] leading-snug font-semibold md:mx-auto md:mt-6 md:max-w-140 md:text-xl">
              Ganti nama sama umurnya, terus foto tiup lilin bareng. Kuenya udah digambar, jadi belum beli kue
              pun bisa mulai.
            </p>
            <LinkButton href="/foto/kamera?theme=ultah" size="large" className="mt-6 md:mt-7">
              Mulai foto ulang tahun
            </LinkButton>
          </div>
          <div className="mx-auto mt-9 w-full max-w-160 px-3 md:mt-10 md:w-[min(52vw,64svh)] md:px-0">
            <Party />
          </div>
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Yang ulang tahun siapa?</h2>
          <ul className="mt-9 grid grid-cols-2 gap-x-5 gap-y-10 md:mt-14 md:grid-cols-4 md:gap-8">
            {PEOPLE.map(({ name, tip, strip }) => (
              <li key={name}>
                <Drawing
                  box={`0 0 ${strip.w} ${strip.h}`}
                  content={strip.content}
                  title={`Contoh strip ulang tahun buat ${name.toLowerCase()}`}
                  className="block h-auto w-full"
                />
                <h3 className="mt-4 text-2xl md:text-3xl">{name}</h3>
                <p className="mt-1.5 text-[16px] leading-snug text-charcoal">{tip}</p>
              </li>
            ))}
          </ul>
          <LinkButton href="/frame/ultah" size="large" className="mt-10 md:mt-14">
            Ganti nama dan umurnya
          </LinkButton>
        </section>

        <section className="bg-backdrop text-white">
          <div className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-28">
            <h2 className="max-w-[9em] text-[13vw] md:text-[min(6.4vw,92px)]">Kasih kejutan album ucapan</h2>
            <ol className="mt-9 grid gap-9 text-on-backdrop md:mt-14 md:grid-cols-3 md:gap-10">
              {STEPS.map((step, i) => (
                <li key={step.title} className="border-t-2 border-current pt-5">
                  <p className="font-heading text-5xl leading-none font-extrabold md:text-7xl">{i + 1}</p>
                  <h3 className="mt-3 text-[26px] md:text-4xl">{step.title}</h3>
                  <p className="mt-2 max-w-100 text-[17px] font-semibold">{step.text}</p>
                </li>
              ))}
            </ol>
            <LinkButton href="/hajatan/buat" variant="light" size="large" className="mt-10 md:mt-14">
              Buat acara
            </LinkButton>
          </div>
        </section>

        <section className="py-18 md:py-30">
          <div className="mx-auto max-w-360">
            <h2 className="px-5 text-[13vw] md:px-10 md:text-[min(6.4vw,92px)]">Frame lain yang seru</h2>
            <div className="mt-8 md:mt-14">
              <FrameRow
                items={[
                  ["koran", "Bikin dia jadi berita utama."],
                  ["karaoke", "Kalau pestanya di tempat karaoke."],
                  ["bunga", "Buat foto dari dekat."],
                  ["kalender", "Pilih bulan ulang tahunnya."],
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

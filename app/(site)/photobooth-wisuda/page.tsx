import type { Metadata } from "next";
import Link from "next/link";
import { Drawing, SceneSvg } from "@/components/drawing";
import { FrameRow } from "@/components/frame/frame-row";
import { Faq } from "@/components/site/faq";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { LinkButton } from "@/components/ui/button";
import { C, SKIN, place } from "@/lib/art/base";
import { CARD_SIZE, tableCard } from "@/lib/art/cards";
import { frameStripSvg } from "@/lib/art/compose";
import { composeCrew, person, type Character, type Pose } from "@/lib/art/people";
import { PROP, whiteOutline } from "@/lib/art/props";
import { MAX_STRIPS } from "@/lib/event";
import { SITE_URL } from "@/lib/site";
import { THEMES } from "@/lib/themes";

export const metadata: Metadata = {
  title: "Photobooth online buat wisuda",
  description:
    "Frame wisuda gratis yang predikatnya kamu tulis sendiri. Foto bareng orang tua, dosen, dan temen seangkatan langsung dari HP.",
  alternates: { canonical: "/photobooth-wisuda" },
};

const CREAM = "#F4F1EA";
const COMPANIONS: { name: string; text: string; crew: Character[]; pose: Pose[]; prop?: string }[] = [
  {
    name: "Ibu dan Bapak",
    text: "Duluan aja, mumpung bajunya masih rapi.",
    crew: [
      { style: "hijab", accessory: "#F2B8C6", shirt: "#7A2230", skin: SKIN.b },
      { style: "peci", shirt: "#2F6B4F", skin: SKIN.c, motif: "buttoned", hair: "#6F747A" },
    ],
    pose: [
      [4, 0, 5, "touched"],
      [-4, -6, -4, "smile"],
    ],
  },
  {
    name: "Dosen pembimbing",
    text: "Yang antre biasanya banyak, jadi satu strip cukup.",
    crew: [{ style: "short", glasses: true, shirt: CREAM, skin: SKIN.b, motif: "buttoned", hair: "#8B9097" }],
    pose: [[0, -8, 0, "calm"]],
    prop: place(48, 112, 0.86, whiteOutline(PROP.revision()), -5),
  },
  {
    name: "Temen sebimbingan",
    text: "Dulu bareng-bareng nunggu di depan ruang dosen.",
    crew: [
      { style: "gradCap", shirt: "#222226", skin: SKIN.a },
      { style: "gradCap", shirt: "#222226", skin: SKIN.d },
    ],
    pose: [
      [5, 3, 8, "laugh"],
      [-5, 0, -8, "bigLaugh"],
    ],
  },
  {
    name: "Adik tingkat",
    text: "Dia yang bawain bunga, masa nggak diajak.",
    crew: [{ style: "ponytail", accessory: C.yellow, shirt: "#2B3A55", skin: SKIN.a }],
    pose: [[0, -6, 0, "bigLaugh"]],
    prop: place(48, 108, 0.86, whiteOutline(PROP.flowers())),
  },
  {
    name: "Abang fotokopi",
    text: "Dia hafal judul skripsi kamu saking seringnya.",
    crew: [{ style: "cap", accessory: C.green, shirt: "#C8501E", skin: SKIN.c }],
    pose: [[0, 0, 4, "wink", "peace"]],
  },
  {
    name: "Yang belum lulus",
    text: "Rangkul aja, jangan ditanya kapan.",
    crew: [{ style: "curly", shirt: "#3B4A54", skin: SKIN.d }],
    pose: [[0, 6, -6, "tired"]],
  },
];

const KIDS: Character[] = [
  { style: "gradCap", shirt: "#222226", skin: SKIN.c, small: true },
  { style: "gradCap", shirt: "#222226", skin: SKIN.a, small: true },
  { style: "gradCap", shirt: "#222226", skin: SKIN.b, small: true },
];
const HONORS = [
  {
    caption: "Buat yang akhirnya bisa tidur",
    strip: frameStripSvg("lega", "wisuda", {
      color: "ivory",
      texts: { title: "LULUS JUGA", honors: "SANGAT LEGA", name: "Dinda, Sastra Indonesia" },
    }),
  },
  {
    caption: "Buat yang nggak buru-buru",
    strip: frameStripSvg("lama", "wisuda", {
      color: "maroon",
      crew: [
        { style: "gradCap", shirt: "#222226", skin: SKIN.d, glasses: true },
        { style: "curly", shirt: "#3B4A54", skin: SKIN.c },
        { style: "gradCap", shirt: "#222226", skin: SKIN.a },
      ],
      texts: { title: "AKHIRNYA", honors: "SEMESTER 13", name: "Bagas, Teknik Mesin" },
    }),
  },
  {
    caption: "Buat foto sama keluarga",
    strip: frameStripSvg("ibu", "wisuda", {
      color: "blue",
      theme: "keluarga",
      texts: { title: "SARJANA", honors: "BANGGANYA IBU", name: "Anak pertama" },
    }),
  },
  {
    caption: "Wisuda TK juga bisa",
    strip: frameStripSvg("tk", "wisuda", {
      color: "green",
      theme: "pasfoto",
      crew: KIDS,
      texts: { title: "LULUS TK", honors: "JARANG NANGIS", name: "Kelas Matahari" },
    }),
  },
];

const QUESTIONS = [
  {
    question: "Topinya kepotong terus, gimana?",
    answer:
      "Mundurin HP-nya sedikit atau minta yang paling tinggi pindah ke tengah. Kalau udah telanjur, posisi fotonya masih bisa digeser pas edit.",
  },
  {
    question: "Keluarga nggak bisa datang, bisa foto bareng?",
    answer: (
      <>
        Bisa lewat <Link href="/sebelahan">Sebelahan</Link>. Kamu foto pakai toga, kirim linknya ke rumah,
        nanti fotonya digabung jadi satu strip.
      </>
    ),
  },
  {
    question: "Bisa dicetak hari itu juga?",
    answer: (
      <>
        Bisa. Pilih Cetak pas mau simpan, terus kirim filenya ke tempat cetak foto dekat kampus.{" "}
        <Link href="/photobox-online">Contoh chat buat tempat cetaknya</Link> tinggal kamu salin.
      </>
    ),
  },
  {
    question: "Harus pakai frame wisuda?",
    answer: "Nggak. Tema fotonya bisa dipakai di frame apa aja, jadi boleh ganti sampai ketemu yang cocok.",
  },
];

function Graduates() {
  const { crew, scenes } = THEMES.wisuda;
  const scene = scenes[2];
  const people = composeCrew({ w: 176, h: 120, crew, pose: scene.poses });
  return (
    <Drawing
      box="0 -14 176 134"
      content={
        people.map((p) => person({ ...p.person, x: p.x, y: p.y, s: p.s, r: p.r })).join("") + scene.prop(176)
      }
      title="Tiga orang ketawa sambil lempar topi wisuda"
      className="alive block h-auto w-full overflow-visible"
    />
  );
}

export default function Page() {
  return (
    <>
      <Header tone="backdrop" />
      <main>
        <section className="overflow-hidden bg-backdrop pt-18 text-white md:pt-22">
          <div className="mx-auto grid max-w-360 px-5 pt-3 md:min-h-[min(74svh,680px)] md:grid-cols-[1fr_1.05fr] md:gap-6 md:px-10 md:pt-[4svh]">
            <div className="md:pb-16">
              <h1 className="text-[15.5vw] md:text-[min(7.6vw,15svh)]">Photobooth buat wisuda</h1>
              <p className="mt-5 max-w-100 text-[17px] leading-snug font-semibold text-on-backdrop md:mt-7 md:text-xl">
                Buat yang lulus sama yang nemenin dari semester satu. Fotonya dari HP, predikatnya kamu tulis
                sendiri.
              </p>
              <LinkButton
                href="/foto/kamera?theme=wisuda"
                variant="light"
                size="large"
                className="mt-6 md:mt-7"
              >
                Mulai foto wisuda
              </LinkButton>
            </div>
            <div className="mt-10 self-end md:mt-0">
              <Graduates />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Jangan lupa ajak mereka</h2>
          <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-9 md:mt-14 md:grid-cols-6 md:gap-x-5">
            {COMPANIONS.map((x, i) => (
              <li key={x.name}>
                <SceneSvg
                  w={96}
                  h={120}
                  crew={x.crew}
                  pose={x.pose}
                  bg={i % 2 ? C.blue : C.red}
                  prop={() => x.prop ?? ""}
                />
                <h3 className="mt-3.5 text-[22px] leading-[1.05] md:text-2xl">{x.name}</h3>
                <p className="mt-1.5 text-[15px] leading-snug text-charcoal">{x.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-gray">
          <div className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-28">
            <div className="md:grid md:grid-cols-[1.4fr_1fr] md:items-end md:gap-12">
              <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Predikatnya bebas</h2>
              <div className="mt-4 md:mt-0 md:pb-2">
                <p className="max-w-105 text-lg leading-snug text-charcoal">
                  Judul, predikat, sama nama jurusannya bisa kamu ganti. Warnanya ada empat, tinggal pilih
                  yang paling mirip almamater.
                </p>
                <LinkButton href="/frame/wisuda" className="mt-4">
                  Tulis predikat sendiri
                </LinkButton>
              </div>
            </div>
            <ul className="mt-9 grid grid-cols-2 gap-x-5 gap-y-10 md:mt-14 md:grid-cols-4 md:gap-8">
              {HONORS.map(({ caption, strip }) => (
                <li key={caption}>
                  <Drawing
                    box={`0 0 ${strip.w} ${strip.h}`}
                    content={strip.content}
                    title={`Contoh strip wisuda. ${caption}`}
                    className="block h-auto w-full"
                  />
                  <p className="mt-3.5 text-lg leading-snug font-bold">{caption}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="overflow-hidden bg-maroon text-ivory">
          <div className="mx-auto grid max-w-360 gap-10 px-5 pt-16 md:grid-cols-[1.3fr_1fr] md:items-center md:px-10 md:pt-0">
            <div className="md:py-24">
              <h2 className="max-w-[9em] text-[13vw] md:text-[min(5.4vw,78px)]">Lagi jadi panitia wisuda?</h2>
              <p className="mt-5 max-w-115 text-lg leading-snug md:text-xl">
                Tempel QR-nya di stand jurusan atau deket pintu keluar. Foto dari semua orang masuk ke satu
                album dan bisa kamu download sekaligus. Satu acara muat {MAX_STRIPS} strip, jadi kalau
                wisudawannya banyak, bikin satu acara per jurusan.
              </p>
              <LinkButton href="/hajatan/buat" variant="yellow" size="large" className="mt-7">
                Buat acara
              </LinkButton>
            </div>
            <Drawing
              box={`0 0 ${CARD_SIZE.w} ${CARD_SIZE.h}`}
              content={tableCard({
                link: `${SITE_URL}/hajatan`,
                headline: "Udah foto belum?",
                name: "Wisuda Teknik",
                details: "Aula Barat, 17 April 2027",
                paper: "#FFC414",
                text: "#141414",
                count: 1,
              })}
              title="Contoh kartu QR buat acara wisuda"
              className="mx-auto -mb-16 h-100 w-auto rotate-3 shadow-[0_18px_40px_rgb(0_0_0/.35)] md:-mb-24 md:h-130"
            />
          </div>
        </section>

        <section className="py-18 md:py-30">
          <div className="mx-auto max-w-360">
            <h2 className="px-5 text-[13vw] md:px-10 md:text-[min(6.4vw,92px)]">Frame lain yang cocok</h2>
            <div className="mt-8 md:mt-14">
              <FrameRow
                items={[
                  ["koran", "Bikin kelulusan kamu jadi berita utama."],
                  ["rapor", "Isi nilai yang nggak ada di transkrip."],
                  ["film", "Hitam putih, jadi warna toganya nggak ngaruh."],
                  ["pasfoto", "Beberapa ukuran selembar, bisa dibagi ke temen."],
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

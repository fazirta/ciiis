import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Kaki } from "@/components/situs/kaki";
import { Kepala } from "@/components/situs/kepala";
import { SalinPesan } from "@/components/situs/salin-pesan";
import { DaftarTanya } from "@/components/situs/tanya";
import { Tautan } from "@/components/ui/tombol";

export const metadata: Metadata = {
  title: "Photobox online yang bisa dicetak 4R",
  description:
    "Foto pakai photobox online gratis, simpan lembar 4R isi dua strip, lalu cetak di tukang foto mana saja. Ada pesan yang tinggal disalin buat percetakannya.",
};

const PESAN =
  "Kak, mau cetak foto 4R, kertas glossy, 1 lembar. Filenya sudah pas 10,2 x 15,2 cm 300 dpi, jadi tolong jangan di-crop atau diperbesar, ya. Isinya dua strip yang nanti aku potong sendiri di tengah.";

const LANGKAH = [
  {
    judul: "Simpan yang Cetak",
    isi: "Setelah menghias, tekan Simpan lalu pilih Cetak. Kamu dapat satu gambar 1200 × 1800 piksel.",
  },
  {
    judul: "Kirim sebagai dokumen",
    isi: "Lewat WhatsApp, pilih Dokumen dan jangan Galeri. Kalau lewat Galeri, gambarnya diperkecil dan hasil cetaknya jadi buram.",
  },
  {
    judul: "Potong di tengah",
    isi: "Pakai cutter dan penggaris, ikuti garis putus-putusnya. Satu buatmu, satu buat temanmu.",
  },
];

const KERTAS = [
  ["Glossy", "Mengilap, warnanya paling keluar. Gampang kelihatan bekas jari."],
  ["Doff", "Tidak silau, enak ditulisi di belakangnya. Cocok buat ditempel di jurnal."],
  ["Stiker", "Tinggal kupas dan tempel di casing HP atau laptop. Tidak semua tempat punya."],
] as const;

const TANYA = [
  {
    tanya: "Photobox sama photobooth bedanya apa?",
    jawab:
      "Sama saja. Orang Indonesia lebih sering bilang photobox, dan di sini dua-duanya berarti foto beberapa kali berturut-turut lalu jadi satu strip.",
  },
  {
    tanya: "Bisa cetak sendiri di rumah?",
    jawab:
      "Bisa, asal ada kertas foto ukuran 4×6 inci atau 10×15 cm. Di pengaturan printer pilih ukuran itu, skala 100%, dan nyalakan tanpa tepi kalau ada.",
  },
  {
    tanya: "Kalau cuma mau satu strip?",
    jawab:
      "Tetap cetak yang 4R karena itu ukuran kertas yang dijual, lalu kasih strip satunya ke orang lain. Strip satuannya bisa kamu simpan juga dengan memilih Strip.",
  },
  {
    tanya: "Berapa harga cetaknya?",
    jawab:
      "Kami tidak mencetak, jadi harganya ikut toko masing-masing. Tanyakan harga cetak foto 4R per lembar, itu ukuran yang paling umum.",
  },
];

export default function Page() {
  return (
    <>
      <Kepala nada="latar" />
      <main>
        <section className="overflow-hidden bg-latar pt-18 text-white md:pt-22">
          <div className="mx-auto grid max-w-360 gap-10 px-5 pt-3 pb-16 md:grid-cols-[1.25fr_1fr] md:gap-6 md:px-10 md:pt-[4svh] md:pb-24">
            <div>
              <h1 className="text-[15vw] md:text-[min(7.6vw,13.5svh)]">
                Photobox online, jadinya kertas beneran.
              </h1>
              <p className="mt-5 max-w-96 text-[17px] leading-snug font-semibold text-pada-latar md:mt-7 md:text-lg">
                Foto di HP, simpan ukuran 4R, cetak di tukang foto dekat rumah. Satu lembar isinya dua strip.
              </p>
              <Tautan href="/foto" ragam="terang" ukuran="besar" className="mt-6">
                Mulai foto
              </Tautan>
            </div>
            <div className="mx-auto w-[72%] max-w-80 md:mt-6 md:mr-6 md:w-full md:max-w-90">
              <div className="grid grid-cols-[1fr_auto] gap-x-2.5">
                <p className="mb-2 flex items-center gap-2 text-[15px] font-bold text-pada-latar">
                  <span aria-hidden className="h-3 flex-1 border-x-2 border-b-2 border-current" />
                  10,2 cm
                  <span aria-hidden className="h-3 flex-1 border-x-2 border-b-2 border-current" />
                </p>

                <div className="relative col-start-1 row-start-2 flex bg-white shadow-[0_18px_40px_rgb(0_0_0/.3)]">
                  {[0, 1].map((i) => (
                    <Image
                      key={i}
                      src="/contoh/spanduk.webp"
                      alt={i ? "" : "Contoh lembar 4R berisi dua strip spanduk pecel lele"}
                      width={480}
                      height={1440}
                      unoptimized
                      className="h-auto w-1/2"
                    />
                  ))}
                  <span
                    aria-hidden
                    className="absolute inset-y-0 left-1/2 border-l-2 border-dashed border-tinta/60"
                  />
                </div>
                <p className="row-start-2 flex flex-col items-center gap-2 text-[15px] font-bold text-pada-latar">
                  <span aria-hidden className="w-3 flex-1 border-y-2 border-r-2 border-current" />
                  <span className="[writing-mode:vertical-rl]">15,2 cm</span>
                  <span aria-hidden className="w-3 flex-1 border-y-2 border-r-2 border-current" />
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="max-w-[9em] text-[13vw] md:text-[min(6.4vw,92px)]">Dari HP ke tukang cetak</h2>
          <ol className="mt-9 grid gap-9 md:mt-14 md:grid-cols-3 md:gap-10">
            {LANGKAH.map((l, i) => (
              <li key={l.judul} className="border-t-2 border-tinta pt-5">
                <p className="font-judul text-5xl leading-none font-extrabold text-latar md:text-7xl">
                  {i + 1}
                </p>
                <h3 className="mt-3 text-[26px] md:text-4xl">{l.judul}</h3>
                <p className="mt-2 max-w-100 text-[17px] text-arang">{l.isi}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-abu">
          <div className="mx-auto grid max-w-360 gap-10 px-5 py-18 md:grid-cols-2 md:items-center md:gap-16 md:px-10 md:py-28">
            <div>
              <h2 className="text-[13vw] md:text-[min(5.4vw,78px)]">Bilang begini ke percetakannya</h2>
              <p className="mt-4 max-w-105 text-lg leading-snug text-arang">
                Yang paling sering bikin strip gagal adalah mesin yang membesarkan gambar sendiri. Pesan ini
                mencegahnya.
              </p>
            </div>
            <div className="justify-self-end">
              <p className="ml-auto max-w-120 rounded-lg rounded-tr-none bg-[#d5f7ce] px-5 py-4 text-lg leading-snug md:px-7 md:py-6 md:text-[22px]">
                {PESAN}
              </p>
              <div className="mt-4 flex justify-end">
                <SalinPesan teks={PESAN} />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Pilih kertasnya</h2>
          <dl className="mt-8 md:mt-12">
            {KERTAS.map(([nama, isi]) => (
              <div
                key={nama}
                className="grid gap-x-10 gap-y-1.5 border-t-2 border-tinta py-6 last:border-b-2 md:grid-cols-[1fr_1.6fr] md:items-baseline md:py-8"
              >
                <dt className="font-judul text-[26px] leading-none font-extrabold tracking-tight md:text-4xl">
                  {nama}
                </dt>
                <dd className="max-w-150 text-[17px] text-arang md:text-lg">{isi}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mx-auto grid max-w-360 gap-8 px-5 pb-20 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:pb-34">
          <div>
            <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Masih penasaran</h2>
            <p className="mt-4 max-w-80 text-lg leading-snug text-arang">
              Kameranya tidak mau nyala?{" "}
              <Link href="/bantuan" className="font-bold text-tinta underline underline-offset-4">
                Lihat bantuan
              </Link>
            </p>
          </div>
          <DaftarTanya isi={TANYA} />
        </section>
      </main>
      <Kaki />
    </>
  );
}

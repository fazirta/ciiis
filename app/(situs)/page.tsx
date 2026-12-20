import Link from "next/link";
import { Jemuran } from "@/components/beranda/jemuran";
import { Meja } from "@/components/beranda/meja";
import { Menyambung } from "@/components/beranda/menyambung";
import { Panggung } from "@/components/beranda/panggung";
import { PilihNaskah } from "@/components/beranda/pilih-naskah";
import { Kaki } from "@/components/situs/kaki";
import { Kepala } from "@/components/situs/kepala";
import { DaftarTanya } from "@/components/situs/tanya";
import { Tautan } from "@/components/ui/tombol";
import { DAFTAR_FRAME } from "@/lib/frame";

const SIMPANAN = [
  {
    apa: "Foto sendiri atau segeng",
    mana: "Di HP-mu saja. Kami tidak pernah menerima filenya.",
    lama: "Sampai kamu hapus",
  },
  {
    apa: "Sebelahan",
    mana: "Dikunci di HP-mu sebelum dikirim, dan kuncinya cuma ada di tautan. Kami tidak bisa membukanya.",
    lama: "24 jam",
  },
  {
    apa: "Hajatan",
    mana: "Masuk album kalau tamunya setuju. Tuan rumah bisa menghapus kapan saja.",
    lama: "30 hari",
  },
];

const TANYA = [
  {
    tanya: "Beneran gratis?",
    jawab:
      "Iya. Semua frame, filter, dan ukuran simpan terbuka dari awal. Tulisan ciiis di bawah strip juga boleh kamu matikan.",
  },
  {
    tanya: "Bisa dicetak?",
    jawab: (
      <>
        Bisa. Simpan sebagai lembar 4R, isinya dua strip dengan garis potong di tengah. Percetakan foto mana
        pun bisa mencetaknya. <Link href="/photobox-online">Ini cara mintanya</Link> supaya tidak terpotong.
      </>
    ),
  },
  {
    tanya: "Kameranya tidak mau nyala",
    jawab: (
      <>
        Biasanya karena tautannya dibuka dari dalam Instagram atau TikTok, atau izinnya pernah ditolak.
        Langkahnya ada di <Link href="/bantuan">halaman bantuan</Link>. Sambil menunggu, kamu bisa pakai foto
        dari galeri.
      </>
    ),
  },
  {
    tanya: "Aku tidak mau pakai aba-aba",
    jawab:
      "Pilih “Gaya bebas” sebelum mulai. Fotonya empat kali seperti biasa, tanpa naskah dan tanpa gambar tambahan.",
  },
  {
    tanya: "Kenapa merah dan biru?",
    jawab:
      "Itu warna latar pas foto. Yang lahir di tahun ganjil pakai merah, yang tahun genap pakai biru. Kamu bisa menukarnya di bagian bawah halaman ini.",
  },
];

export default function Page() {
  return (
    <>
      <Kepala nada="belah" />
      <main>
        <section className="relative flex min-h-svh flex-col overflow-hidden bg-latar pt-18 text-white md:h-svh md:max-h-240 md:min-h-160 md:pt-22">
          <div className="relative z-10 px-5 pt-3 md:pointer-events-none md:px-10 md:pt-[4svh] md:*:pointer-events-auto">
            <h1 className="text-[15.5vw] md:text-[min(7.6vw,14.5svh)]">
              Pas foto,
              <br />
              tapi boleh
              <br />
              ketawa.
            </h1>
            <p className="mt-4 max-w-88 text-[17px] leading-snug font-semibold text-pada-latar md:mt-5 md:max-w-92 md:text-lg">
              Photobooth di browser HP. Pilih naskahnya, ikuti empat aba-aba, simpan stripnya. Gratis dan
              tanpa daftar.
            </p>
            <div className="mt-5 flex gap-2.5 md:mt-6">
              <Tautan href="/foto" ragam="terang" ukuran="besar">
                Mulai foto
              </Tautan>
              <Tautan href="/frame" ragam="garis" ukuran="besar" className="text-pada-latar">
                Lihat frame
              </Tautan>
            </div>
          </div>
          <Panggung />
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <div className="mb-8 md:mb-12 md:grid md:grid-cols-[1.4fr_1fr] md:items-end md:gap-12">
            <h2 className="text-[13vw] md:text-[min(7vw,104px)]">Bingung gaya? Ada naskahnya.</h2>
            <p className="mt-4 max-w-105 text-lg leading-snug text-arang md:mt-0 md:pb-2 md:text-xl">
              Setiap jepretan punya aba-aba dan benda yang ikut masuk foto. Kamu tinggal nurut, hasilnya jadi
              cerita empat babak.
            </p>
          </div>
          <PilihNaskah />
        </section>

        <section className="overflow-hidden bg-abu pt-18 pb-10 md:pt-28 md:pb-16">
          <div className="mx-auto mb-10 max-w-360 px-5 md:mb-14 md:flex md:items-end md:justify-between md:gap-12 md:px-10">
            <h2 className="max-w-[9em] text-[13vw] md:text-[min(6.4vw,92px)]">
              Framenya dari yang sering kamu lihat.
            </h2>
            <div className="mt-4 max-w-96 md:mt-0 md:pb-2">
              <p className="text-lg leading-snug text-arang">
                Struk kafe, spanduk pecel lele, kaleng kerupuk, rapor. Ada {DAFTAR_FRAME.length}, tulisannya
                bisa kamu ganti semua.
              </p>
              <Tautan href="/frame" className="mt-4">
                Lihat semua frame
              </Tautan>
            </div>
          </div>
          <Jemuran />
        </section>

        <Menyambung />
        <Meja />

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Fotomu disimpan di mana?</h2>
          <div className="mt-8 md:mt-12">
            {SIMPANAN.map((s) => (
              <div
                key={s.apa}
                className="grid gap-x-10 gap-y-1.5 border-t-2 border-tinta py-6 last:border-b-2 md:grid-cols-[1fr_1.3fr_200px] md:items-baseline md:py-8"
              >
                <h3 className="text-[26px] md:text-4xl">{s.apa}</h3>
                <p className="max-w-130 text-[17px] text-arang md:text-lg">{s.mana}</p>
                <p className="font-bold md:text-right">{s.lama}</p>
              </div>
            ))}
          </div>
          <Tautan href="/privasi" ragam="garis" className="mt-7">
            Baca aturan privasinya
          </Tautan>
        </section>

        <section className="mx-auto grid max-w-360 gap-8 px-5 pb-20 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:pb-34">
          <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Yang sering ditanya</h2>
          <DaftarTanya isi={TANYA} />
        </section>
      </main>
      <Kaki />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Gambar } from "@/components/gambar";
import { PilihSambung } from "@/components/sebelahan/pilih-sambung";
import { Kaki } from "@/components/situs/kaki";
import { Kepala } from "@/components/situs/kepala";
import { DaftarTanya } from "@/components/situs/tanya";
import { Tautan } from "@/components/ui/tombol";
import { ALAMAT } from "@/lib/alamat";
import { stripSebelahanSvg } from "@/lib/seni/susun";

export const metadata: Metadata = {
  title: "Foto berdua beda kota",
  description:
    "Kamu foto duluan, kirim tautannya, lalu dia mengisi sisi sebelahnya kapan sempat. Posenya diarahkan supaya menyambung jadi satu strip.",
};

const TEKS = { kiri: "Rani", kanan: "Dimas", bawah: "Hujannya beda, payungnya satu." };

const TANYA = [
  {
    tanya: "Harus online bareng?",
    jawab: "Tidak. Kamu bisa foto sekarang dan dia nanti malam. Batasnya 24 jam sejak kamu mengirim.",
  },
  {
    tanya: "Siapa saja yang bisa lihat fotonya?",
    jawab: (
      <>
        Siapa pun yang memegang tautannya, jadi jangan ditaruh di grup besar. Kuncinya menempel di ujung
        tautan dan tidak pernah dikirim ke server, jadi kami sendiri tidak bisa membukanya. Penjelasan
        lengkapnya ada di <Link href="/privasi">halaman privasi</Link>.
      </>
    ),
  },
  {
    tanya: "Kenapa hilang setelah 24 jam?",
    jawab:
      "Supaya foto kalian tidak menginap di server. Simpan stripnya begitu jadi, karena tautan yang sudah lewat tidak bisa dihidupkan lagi.",
  },
  {
    tanya: "Dia salah gaya. Bisa diulang?",
    jawab:
      "Bisa. Di halaman stripnya ada tombol buat mengulang bagiannya, sesering apa pun selama tautannya masih hidup.",
  },
  {
    tanya: "Kalau yang mau ikut lebih dari dua orang?",
    jawab:
      "Tiap sisi boleh diisi ramai-ramai, misalnya sekeluarga di Solo dan sekeluarga di Medan. Yang disambung tetap dua tempat.",
  },
];

export default function Page() {
  const separuh = stripSebelahanSvg("payung", TEKS, "kiri");
  const utuh = stripSebelahanSvg("payung", TEKS);
  const situs = ALAMAT.replace(/^https?:\/\//, "");
  return (
    <>
      <Kepala nada="belah" />
      <main>
        <section className="relative flex flex-col overflow-hidden bg-latar pt-18 text-white md:h-svh md:max-h-240 md:min-h-160 md:pt-22">
          <span aria-hidden className="absolute inset-y-0 right-0 w-1/2 bg-seberang" />
          <div className="relative z-10 px-5 pt-3 md:px-10 md:pt-[2svh]">
            <h1 className="text-[14.5vw] md:grid md:grid-cols-2 md:gap-[0.24em] md:text-[min(7.6vw,14svh)]">
              <span className="md:text-right">Satu strip,</span> <span>dua kota.</span>
            </h1>
          </div>
          <p className="relative z-10 mt-3 max-w-96 px-5 text-[19px] leading-snug font-bold md:absolute md:bottom-10 md:left-10 md:max-w-66 md:px-0 md:text-lg md:font-semibold md:text-pada-latar">
            Kamu foto duluan, terus kirim tautannya. Dia mengisi sisi sebelah kapan sempat.
          </p>
          <PilihSambung />
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="max-w-[10em] text-[13vw] md:text-[min(6.4vw,92px)]">
            Fotonya gantian, jadinya barengan.
          </h2>
          <ol className="mt-10 grid gap-14 md:mt-16 md:grid-cols-3 md:gap-10">
            <li className="flex min-w-0 flex-col">
              <div className="grid aspect-4/3 justify-items-center overflow-hidden bg-abu pt-7 md:aspect-square md:pt-10">
                <div className="flex h-0 w-[80%]">
                  <Gambar kotak="0 0 200 600" isi={separuh.isi} className="block h-auto w-1/2 self-start" />
                  <span className="aspect-1/3 w-1/2 self-start border-2 border-l-0 border-dashed border-perak" />
                </div>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Kamu isi sisi kiri</h3>
              <p className="mt-2 max-w-100 text-[17px] text-arang">
                Empat jepretan pakai naskah yang kamu pilih. Di sebelahmu ada contoh gayanya, jadi tanganmu
                pas di garis sambungan.
              </p>
            </li>
            <li className="flex min-w-0 flex-col">
              <div className="grid aspect-4/3 content-center gap-2.5 overflow-hidden bg-abu px-7 md:aspect-square md:px-10">
                <div className="ml-auto max-w-72 rounded-lg rounded-tr-none bg-[#d5f7ce] px-4 py-3 text-[17px] leading-snug">
                  Fotoku sudah di sebelah kiri. Sekarang giliranmu di kanan, ya.
                  <span className="mt-1 block truncate text-biru-tua underline">{situs}/s/k7mp4r2wxd</span>
                </div>
                <div className="mr-auto rounded-lg rounded-tl-none bg-white px-4 py-3 text-[17px] leading-snug">
                  bentar mandi dulu 😭
                </div>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Kirim tautannya</h3>
              <p className="mt-2 max-w-100 text-[17px] text-arang">
                Lewat WhatsApp atau apa saja. Fotonya sudah dikunci di HP-mu sebelum berangkat, dan kuncinya
                cuma ada di tautan itu.
              </p>
            </li>
            <li className="flex min-w-0 flex-col">
              <div className="grid aspect-4/3 justify-items-center overflow-hidden bg-abu pt-7 md:aspect-square md:pt-10">
                <div className="h-0 w-[80%]">
                  <Gambar
                    kotak={`0 0 ${utuh.w} ${utuh.h}`}
                    isi={utuh.isi}
                    judul="Strip jadi: Rani di kiri dan Dimas di kanan berbagi satu payung"
                    className="block h-auto w-full"
                  />
                </div>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Dia isi sisi kanan</h3>
              <p className="mt-2 max-w-100 text-[17px] text-arang">
                Fotomu muncul di pinggir kameranya supaya gayanya nyambung. Begitu selesai, stripnya jadi di
                HP kalian berdua.
              </p>
            </li>
          </ol>
        </section>

        <section className="mx-auto grid max-w-360 gap-8 px-5 pb-20 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:pb-34">
          <div>
            <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Sebelum mengajak dia</h2>
            <Tautan href="/sebelahan/foto" ukuran="besar" className="mt-6">
              Foto bagianku
            </Tautan>
          </div>
          <DaftarTanya isi={TANYA} />
        </section>
      </main>
      <Kaki />
    </>
  );
}

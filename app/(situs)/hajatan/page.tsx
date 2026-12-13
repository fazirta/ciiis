import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Gambar } from "@/components/gambar";
import { LayarBesar } from "@/components/hajatan/layar-besar";
import { Kaki } from "@/components/situs/kaki";
import { Kepala } from "@/components/situs/kepala";
import { DaftarTanya } from "@/components/situs/tanya";
import { Tautan } from "@/components/ui/tombol";
import { HARI_ACARA, MAKS_STRIP, type Acara, type StripAcara } from "@/lib/acara";
import { ALAMAT } from "@/lib/alamat";
import { AJAKAN, kartuMeja, UKURAN_KARTU } from "@/lib/seni/kartu";
import { KOTAK_PENJOR, penjor } from "@/lib/seni/janur";

export const metadata: Metadata = {
  title: "Photobooth buat nikahan dan acara",
  description:
    "Buat acaranya, cetak kartu QR, taruh di meja. Tamu foto dari HP masing-masing, stripnya masuk album dan layar besar. Gratis.",
};

const CONTOH: Acara = {
  id: "contoh",
  nama: "Rani & Dimas",
  keterangan: "Bandung, 12 Juni 2027",
  frame: "hajatan",
  warna: "marun",
  isian: {},
  terbuka: true,
  albumTamu: true,
  dibuat: 0,
  habis: 0,
};
const TAMU = [
  ["Geng kos Cisitu", "Rendangnya juara. Pengantinnya juga."],
  ["Keluarga Pak Haji Udin", "Semoga awet kayak panci Oma."],
  ["Tim lantai 4", "Dimas, Senin tetap rapat jam sembilan."],
  ["Bridesmaid", "Bunganya sudah ketangkep, tinggal calonnya."],
  ["Teman SMP Rani", "Dulu rebutan penghapus, sekarang nikah duluan."],
  ["Om dan Tante Bekasi", "Selamat menempuh hidup baru, Nak."],
] as const;
const STRIP: StripAcara[] = TAMU.map(([nama, ucapan], i) => ({
  id: `tamu-${i}`,
  waktu: 1_000_003 - i * 7,
  nama,
  ucapan,
  w: 200,
  h: 600,
  sembunyi: false,
  kecil: `/contoh/tamu-${i + 1}.webp`,
  besar: `/contoh/tamu-${i + 1}.webp`,
}));

const DAPAT = [
  {
    apa: "Album",
    isi: "Semua strip terkumpul di satu halaman yang cuma terbuka lewat tautan. Yang kurang pantas bisa kamu sembunyikan atau hapus.",
  },
  {
    apa: "Ucapan",
    isi: "Tamu boleh menulis pesan pendek waktu mengirim strip. Bisa kamu salin semuanya sekaligus.",
  },
  {
    apa: "Layar besar",
    isi: "Strip baru dijemur sendiri di TV atau proyektor, lengkap dengan kode QR buat yang belum kebagian.",
  },
  {
    apa: "Unduhan",
    isi: "Satu berkas ZIP isi semua strip dan ucapannya, siap dicetak atau disimpan.",
  },
];

const TANYA = [
  {
    tanya: "Berapa biayanya?",
    jawab: "Belum ada. Semua yang kamu lihat di halaman ini gratis.",
  },
  {
    tanya: "Tamunya harus pasang aplikasi?",
    jawab:
      "Tidak, dan tidak perlu bikin akun. Kode QR-nya membuka halaman biasa di browser. Tamu yang kameranya bermasalah bisa pakai foto dari galeri.",
  },
  {
    tanya: "Berapa banyak yang muat?",
    jawab: `Satu acara muat ${MAKS_STRIP} strip dan disimpan ${HARI_ACARA} hari sejak dibuat. Unduh semuanya sebelum itu, karena setelahnya terhapus dari server.`,
  },
  {
    tanya: "Kalau sinyal di gedungnya jelek?",
    jawab:
      "Stripnya dirangkai di HP tamu, jadi yang dikirim cuma satu gambar yang ukurannya di bawah 1 MB. Kalau sinyalnya benar-benar hilang, tamu masih bisa menyimpan stripnya di HP.",
  },
  {
    tanya: "Siapa yang bisa melihat albumnya?",
    jawab: (
      <>
        Yang memegang tautan acaramu. Kamu juga bisa menutupnya supaya cuma tuan rumah yang bisa melihat. Tamu
        yang berubah pikiran bisa menarik stripnya sendiri. Lengkapnya ada di{" "}
        <Link href="/privasi">halaman privasi</Link>.
      </>
    ),
  },
  {
    tanya: "Bisa buat acara selain nikahan?",
    jawab:
      "Bisa. Framenya ada yang buat wisuda, ulang tahun, bukber, halalbihalal, tujuh belasan, Imlek, dan yang polos.",
  },
];

export default function Page() {
  const kartu = (ajakan: string, kertas = "#FFC414", teks = "#141414") =>
    kartuMeja({
      tautan: `${ALAMAT}/hajatan`,
      ajakan,
      nama: CONTOH.nama,
      keterangan: CONTOH.keterangan,
      kertas,
      teks,
      jumlah: 3,
    });
  return (
    <>
      <Kepala nada="marun" />
      <main>
        <section className="relative overflow-hidden bg-marun pt-18 pb-12 text-gading md:pt-22 md:pb-20">
          <Gambar
            kotak={KOTAK_PENJOR}
            isi={penjor()}
            className="absolute top-34 -right-28 h-120 w-auto -scale-x-100 overflow-visible md:top-14 md:right-[2.5vw] md:h-[min(82vh,780px)]"
          />
          <Gambar
            kotak={KOTAK_PENJOR}
            isi={penjor()}
            className="absolute top-14 left-[2.5vw] hidden h-[min(82vh,780px)] w-auto overflow-visible md:block"
          />
          <div className="relative px-5 pt-3 md:pt-[4svh] md:text-center">
            <h1 className="max-w-[8em] text-[14.5vw] md:mx-auto md:max-w-[10em] md:text-[min(7.6vw,13svh)]">
              Photobooth pakai HP tamu.
            </h1>
            <p className="mt-4 max-w-70 text-[17px] leading-snug font-semibold md:mx-auto md:mt-6 md:max-w-130 md:text-xl">
              Taruh kartu QR di meja. Tamu memindai, foto dari HP masing-masing, lalu stripnya muncul di album
              dan layar acaramu.
            </p>
            <Tautan href="/hajatan/buat" ragam="kuning" ukuran="besar" className="mt-6 md:mt-7">
              Buat acara
            </Tautan>
          </div>
          <div className="relative mx-auto mt-10 px-5 md:mt-14 md:w-[min(74vw,1120px)] md:px-0">
            <div className="aspect-video overflow-hidden rounded-[1vw] border-[1.6vw] border-tinta bg-tinta md:border-[min(.9vw,14px)]">
              <LayarBesar acara={CONTOH} strip={STRIP} tautan={`${ALAMAT}/hajatan`} />
            </div>
            <span
              aria-hidden
              className="mx-auto block h-[2vw] w-[34%] bg-tinta md:h-5"
              style={{ clipPath: "polygon(14% 0,86% 0,100% 100%,0 100%)" }}
            />
          </div>
        </section>

        <section className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-30">
          <h2 className="max-w-[10em] text-[13vw] md:text-[min(6.4vw,92px)]">
            Beres sebelum katering datang.
          </h2>
          <ol className="mt-10 grid gap-14 md:mt-16 md:grid-cols-3 md:gap-10">
            <li>
              <div className="relative aspect-4/3 overflow-hidden bg-gading md:aspect-square">
                <Image
                  src="/contoh/hajatan.webp"
                  alt=""
                  width={480}
                  height={1440}
                  unoptimized
                  className="absolute top-[34%] left-1/2 h-auto w-[44%] -translate-x-1/2 rotate-3 shadow-[0_10px_24px_rgb(20_20_20/.2)]"
                />
                <p className="absolute top-[8%] left-1/2 w-[72%] -translate-x-1/2 rounded-md border-2 border-tinta bg-white px-4 py-3 text-lg font-semibold">
                  Rani & Dimas
                  <span
                    aria-hidden
                    className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-tinta align-[-3px]"
                  />
                </p>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Isi nama acaranya</h3>
              <p className="mt-2 max-w-100 text-[17px] text-arang">
                Pilih frame dan warnanya. Namanya langsung tercetak di semua strip tamu.
              </p>
            </li>
            <li>
              <div className="grid aspect-4/3 place-items-center overflow-hidden bg-kuning md:aspect-square">
                <div className="grid w-[56%] -rotate-3 grid-cols-2 bg-white shadow-[0_10px_24px_rgb(20_20_20/.22)] md:w-[62%]">
                  {[0, 1, 2, 3].map((i) => (
                    <Gambar
                      key={i}
                      kotak={`0 0 ${UKURAN_KARTU.w} ${UKURAN_KARTU.h}`}
                      isi={kartu(AJAKAN[1], "#7A2230", "#FFF7DF")}
                      className="block h-auto w-full"
                    />
                  ))}
                </div>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Cetak kartunya</h3>
              <p className="mt-2 max-w-100 text-[17px] text-arang">
                Satu lembar A4 isi empat kartu, tinggal dipotong. Tukang fotokopi juga bisa.
              </p>
            </li>
            <li>
              <div className="relative aspect-4/3 overflow-hidden bg-[#D9E27A] md:aspect-square">
                <Image
                  src="/contoh/tamu-3.webp"
                  alt=""
                  width={360}
                  height={1080}
                  unoptimized
                  className="absolute top-[9%] left-[8%] h-auto w-[38%] -rotate-4 shadow-[0_10px_24px_rgb(20_20_20/.2)]"
                />
                <div className="absolute top-[24%] right-[7%] w-[45%] rounded-lg rounded-bl-none bg-white p-4 leading-snug md:p-5">
                  <p className="text-[17px] font-semibold md:text-xl">
                    Dimas, Senin tetap rapat jam sembilan.
                  </p>
                  <p className="mt-2 text-[15px] text-arang">Tim lantai 4</p>
                </div>
              </div>
              <h3 className="mt-5 text-[28px] md:text-4xl">Tamu tinggal pindai</h3>
              <p className="mt-2 max-w-100 text-[17px] text-arang">
                Ada aba-abanya, jadi yang kaku pun ikut bergaya. Ucapannya ikut masuk album.
              </p>
            </li>
          </ol>
        </section>

        <section className="bg-abu">
          <div className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-28">
            <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Yang kamu bawa pulang</h2>
            <dl className="mt-8 md:mt-12">
              {DAPAT.map((d) => (
                <div
                  key={d.apa}
                  className="grid gap-x-10 gap-y-1.5 border-t-2 border-tinta py-6 last:border-b-2 md:grid-cols-[1fr_1.6fr] md:items-baseline md:py-8"
                >
                  <dt className="font-judul text-[26px] leading-none font-extrabold tracking-tight md:text-4xl">
                    {d.apa}
                  </dt>
                  <dd className="max-w-150 text-[17px] text-arang md:text-lg">{d.isi}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="mx-auto grid max-w-360 gap-8 px-5 py-18 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:py-30">
          <div>
            <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Yang biasanya ditanya mertua</h2>
            <Tautan href="/hajatan/buat" ukuran="besar" className="mt-6">
              Buat acara
            </Tautan>
          </div>
          <DaftarTanya isi={TANYA} />
        </section>
      </main>
      <Kaki />
    </>
  );
}

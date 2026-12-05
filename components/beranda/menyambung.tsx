import { Gambar } from "@/components/gambar";
import { Tautan } from "@/components/ui/tombol";
import { stripSebelahanSvg } from "@/lib/seni/susun";

const TEKS = { kiri: "Yogyakarta", kanan: "Makassar", bawah: "Jaraknya 1.040 km, fotonya sebelahan." };

export function Menyambung() {
  const kiri = stripSebelahanSvg("kangen", TEKS, "kiri");
  const kanan = stripSebelahanSvg("kangen", TEKS, "kanan");
  return (
    <section className="relative overflow-hidden bg-latar">
      <span aria-hidden className="absolute inset-y-0 right-0 w-1/2 bg-seberang" />
      <div className="relative mx-auto max-w-360 px-5 py-16 md:px-10 md:py-26">
        <h2 className="mx-auto max-w-[9em] text-center text-[13vw] text-white md:max-w-none md:text-[min(7vw,104px)]">
          Beda kota, tetap sebelahan.
        </h2>
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 md:mt-14 md:grid-cols-[1fr_minmax(300px,390px)_1fr] md:items-center md:gap-x-14">
          <p className="order-1 text-lg leading-snug font-semibold text-pada-latar md:order-none md:max-w-78 md:justify-self-end md:text-right md:text-[22px]">
            Kamu foto duluan, terus kirim tautannya lewat WhatsApp.
          </p>
          <div className="order-3 col-span-2 mx-auto flex w-full max-w-90 md:order-none md:col-span-1 md:max-w-none">
            <Gambar
              kotak="0 0 200 600"
              isi={kiri.isi}
              judul="Paruh kiri strip: Rani di Yogyakarta"
              className="sambung-kiri block h-auto w-1/2"
            />
            <Gambar
              kotak="200 0 200 600"
              isi={kanan.isi}
              judul="Paruh kanan strip: Dimas di Makassar"
              className="sambung-kanan -ml-px block h-auto w-1/2"
            />
          </div>
          <p className="order-2 text-lg leading-snug font-semibold text-pada-seberang md:order-none md:max-w-78 md:text-[22px]">
            Dia foto kapan sempat. Posenya diarahkan supaya nyambung sama posemu.
          </p>
        </div>
        <div className="mt-10 flex justify-center md:mt-14">
          <Tautan href="/sebelahan" ragam="terang" ukuran="besar">
            Ajak dia foto
          </Tautan>
        </div>
      </div>
    </section>
  );
}

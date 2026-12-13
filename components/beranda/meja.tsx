import Image from "next/image";
import { Gambar } from "@/components/gambar";
import { Tautan } from "@/components/ui/tombol";
import { ALAMAT } from "@/lib/alamat";
import { AJAKAN, UKURAN_KARTU, kartuMeja } from "@/lib/seni/kartu";

export function Meja() {
  const kartu = kartuMeja({
    tautan: `${ALAMAT}/hajatan`,
    ajakan: AJAKAN[0],
    nama: "Rani & Dimas",
    keterangan: "Bandung, 12 Juni 2027",
    kertas: "#FFC414",
    teks: "#141414",
    jumlah: 3,
  });
  return (
    <section className="overflow-hidden bg-marun text-gading">
      <div className="mx-auto grid max-w-360 gap-12 px-5 pt-16 md:grid-cols-[1fr_1.15fr] md:items-center md:px-10 md:pt-0">
        <div className="md:py-24">
          <h2 className="max-w-[8em] text-[13vw] md:text-[min(6.4vw,92px)]">
            Punya acara? Taruh kartunya di meja.
          </h2>
          <p className="mt-5 max-w-110 text-lg leading-snug md:text-xl">
            Tamu memindai QR, foto dari HP masing-masing, lalu stripnya masuk ke album acaramu. Tidak ada alat
            yang disewa dan tidak ada aplikasi yang dipasang.
          </p>
          <Tautan href="/hajatan" ragam="kuning" ukuran="besar" className="mt-7">
            Buat acara
          </Tautan>
        </div>
        <div className="relative h-100 md:h-170 md:self-end">
          <Image
            src="/contoh/hajatan.webp"
            alt=""
            width={480}
            height={1440}
            unoptimized
            className="absolute top-[4%] left-0 h-full w-auto -rotate-8 md:top-[10%] md:left-[3%] md:h-[94%]"
          />
          <Image
            src="/contoh/lebaran.webp"
            alt=""
            width={480}
            height={1440}
            unoptimized
            className="absolute top-[12%] right-[-4%] h-full w-auto rotate-10 md:top-[22%] md:right-[2%] md:h-[94%]"
          />
          <Gambar
            kotak={`0 0 ${UKURAN_KARTU.w} ${UKURAN_KARTU.h}`}
            isi={kartu}
            judul="Kartu meja bertuliskan Foto dulu, baru prasmanan, dengan kode QR"
            className="absolute top-[10%] left-1/2 h-[82%] w-auto -translate-x-1/2 rotate-2 shadow-[0_18px_40px_rgb(0_0_0/.35)]"
          />
        </div>
      </div>
    </section>
  );
}

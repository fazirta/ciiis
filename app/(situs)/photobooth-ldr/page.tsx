import type { Metadata } from "next";
import { Gambar } from "@/components/gambar";
import { Kaki } from "@/components/situs/kaki";
import { Kepala } from "@/components/situs/kepala";
import { DaftarTanya } from "@/components/situs/tanya";
import { Tautan } from "@/components/ui/tombol";
import { SAMBUNG, type IdSambung } from "@/lib/naskah";
import { stripSebelahanSvg } from "@/lib/seni/susun";

export const metadata: Metadata = {
  title: "Photobooth LDR, foto berdua walau beda jam",
  description:
    "Photobooth online buat pasangan LDR. Foto bergantian lewat satu tautan, posenya diarahkan supaya menyambung, jadi satu strip berdua.",
};

const KISAH = [
  {
    wib: "21.10",
    cet: "15.10",
    rani: "Foto empat kali di kamar, lampu tidur dinyalakan.",
    dimas: "Kuliah, duduk paling belakang.",
  },
  {
    wib: "21.14",
    cet: "15.14",
    rani: "Kirim tautannya lewat WhatsApp.",
    dimas: "Baca pesannya di bawah meja.",
  },
  { wib: "23.00", cet: "17.00", rani: "Tidur.", dimas: "Pulang, kehujanan, masak mi." },
  {
    wib: "02.40",
    cet: "20.40",
    rani: "Masih tidur.",
    dimas: "Foto bagiannya di dapur. Foto Rani ada di pinggir kameranya.",
  },
  { wib: "06.05", cet: "00.05", rani: "Bangun. Stripnya sudah jadi.", dimas: "Baru mau tidur." },
];

const SISIPAN: Record<IdSambung, { teks: { kiri: string; kanan: string; bawah: string }; saran: string }> = {
  kangen: {
    teks: { kiri: "Bandung", kanan: "Rotterdam", bawah: "Beda enam jam, tetap satu strip." },
    saran: "Buat yang baru sebulan pisah dan masih rajin menghitung hari.",
  },
  payung: {
    teks: { kiri: "Bogor", kanan: "Surabaya", bawah: "Yang hujan cuma Bogor." },
    saran: "Buat malam Minggu yang batal ketemu gara-gara kereta mahal.",
  },
  ngopi: {
    teks: { kiri: "Medan", kanan: "Jogja", bawah: "Ngopi sachet, rasanya sama." },
    saran: "Buat sahabat sekos yang sekarang cuma ketemu di grup.",
  },
  adu: {
    teks: { kiri: "Kakak", kanan: "Adik", bawah: "Skor sementara 1-1." },
    saran: "Buat kakak adik yang dari kecil tidak pernah akur di foto.",
  },
};

const TANYA = [
  {
    tanya: "Kenapa tidak foto bareng lewat video call?",
    jawab:
      "Karena jamnya sering tidak ketemu dan gambarnya sering patah-patah. Kalau bergantian, tiap orang foto pakai kamera HP-nya sendiri, jadi hasilnya sama tajam.",
  },
  {
    tanya: "Dia harus daftar dulu?",
    jawab: "Tidak. Dia tinggal membuka tautanmu di browser, foto empat kali, selesai.",
  },
  {
    tanya: "Kalau dia baru sempat besok malam?",
    jawab:
      "Tautannya hidup 24 jam. Kalau kira-kira lewat, foto bagianmu besok saja supaya waktunya cukup buat kalian berdua.",
  },
  {
    tanya: "Fotonya aman?",
    jawab:
      "Fotonya dikunci di HP-mu sebelum dikirim dan kuncinya cuma ada di tautan. Kami tidak bisa membukanya, dan setelah 24 jam berkasnya dibuang.",
  },
];

const Jam = ({ jam, isi, kanan }: { jam: string; isi: string; kanan?: boolean }) => (
  <div className={kanan ? "pl-4 md:pl-10" : "pr-4 text-right md:pr-10"}>
    <p className="font-judul text-[9vw] leading-none font-extrabold tracking-tight tabular-nums md:text-6xl">
      {jam}
    </p>
    <p className="mt-2 text-[16px] leading-snug font-semibold md:text-xl">{isi}</p>
  </div>
);

export default function Page() {
  return (
    <>
      <Kepala nada="belah" />
      <main>
        <section className="relative overflow-hidden bg-latar pt-18 pb-18 text-white md:pt-22 md:pb-28">
          <span aria-hidden className="absolute inset-y-0 right-0 w-1/2 bg-seberang" />
          <div className="relative px-5 pt-3 md:px-10 md:pt-[3svh]">
            <h1 className="mx-auto max-w-[7em] text-center text-[14.5vw] md:text-[min(8vw,14svh)]">
              Pacarnya jauh, fotonya dempet.
            </h1>
            <div className="mt-6 flex justify-center">
              <Tautan href="/sebelahan/foto" ragam="kuning" ukuran="besar">
                Foto bagianku
              </Tautan>
            </div>
            <div className="mx-auto mt-14 max-w-300 md:mt-20">
              <div className="grid grid-cols-2 text-[15px] font-bold md:text-lg">
                <p className="pr-4 text-right text-pada-latar md:pr-10">Rani di Bandung</p>
                <p className="pl-4 text-pada-seberang md:pl-10">Dimas di Rotterdam</p>
              </div>
              <ol className="mt-5 grid gap-9 md:mt-8 md:gap-12">
                {KISAH.map((k) => (
                  <li key={k.wib} className="grid grid-cols-2">
                    <div className="text-pada-latar">
                      <Jam jam={k.wib} isi={k.rani} />
                    </div>
                    <div className="text-pada-seberang">
                      <Jam jam={k.cet} isi={k.dimas} kanan />
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="bg-abu">
          <div className="mx-auto max-w-360 px-5 py-18 md:px-10 md:py-28">
            <div className="md:grid md:grid-cols-[1.4fr_1fr] md:items-end md:gap-12">
              <h2 className="text-[13vw] md:text-[min(6.4vw,92px)]">Pilih suasananya</h2>
              <p className="mt-4 max-w-105 text-lg leading-snug text-arang md:mt-0 md:pb-2">
                Tiap naskah punya empat gaya yang berpasangan. Kamu menyodorkan tangan ke kanan, dia menyambut
                dari kiri.
              </p>
            </div>
            <ul className="mt-9 grid grid-cols-2 gap-x-5 gap-y-10 md:mt-14 md:grid-cols-4 md:gap-8">
              {(Object.keys(SISIPAN) as IdSambung[]).map((id) => {
                const s = stripSebelahanSvg(id, SISIPAN[id].teks);
                return (
                  <li key={id}>
                    <Gambar
                      kotak={`0 0 ${s.w} ${s.h}`}
                      isi={s.isi}
                      judul={`Contoh strip naskah ${SAMBUNG[id].nama}`}
                      className="block h-auto w-full"
                    />
                    <h3 className="mt-4 text-2xl md:text-3xl">{SAMBUNG[id].nama}</h3>
                    <p className="mt-1.5 text-[16px] leading-snug text-arang">{SISIPAN[id].saran}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="mx-auto grid max-w-360 gap-8 px-5 py-18 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:py-30">
          <div>
            <h2 className="text-[13vw] md:text-[min(5vw,72px)]">Yang ditanya pejuang LDR</h2>
            <Tautan href="/sebelahan" ragam="garis" className="mt-6">
              Lihat cara kerjanya
            </Tautan>
          </div>
          <DaftarTanya isi={TANYA} />
        </section>
      </main>
      <Kaki />
    </>
  );
}

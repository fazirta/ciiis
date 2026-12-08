"use client";

import { Download, Pencil, Share, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Gambar } from "@/components/gambar";
import { useBlobUrl } from "@/components/use-blob-url";
import { kabari } from "@/components/ui/kabar";
import { Lembar } from "@/components/ui/lembar";
import { Tautan, Tombol } from "@/components/ui/tombol";
import { tanggalPanjang } from "@/lib/frame";
import { isiOrang } from "@/lib/seni/orang";
import { useSesi } from "@/lib/sesi";
import {
  daftarRiwayat,
  daftarTautan,
  hapusRiwayat,
  hapusTautan,
  isiRiwayat,
  kosongkanRiwayat,
  type Riwayat,
  type TautanSimpan,
} from "@/lib/simpanan";
import { unduhBerkas } from "@/lib/unduh";

function GambarRiwayat({ r, className }: { r: Riwayat; className?: string }) {
  const url = useBlobUrl(r.gambar);
  return url ? (
    <img src={url} alt={`${r.judul}, ${tanggalPanjang(new Date(r.dibuat))}`} className={className} />
  ) : null;
}

const sisaWaktu = (habis: number) => {
  const jam = Math.ceil((habis - Date.now()) / 3_600_000);
  return jam > 48 ? `${Math.floor(jam / 24)} hari lagi` : `${jam} jam lagi`;
};

export function DaftarFoto() {
  const router = useRouter();
  const [isi, setIsi] = useState<Riwayat[]>();
  const [tautan, setTautan] = useState<TautanSimpan[]>([]);
  const [pilih, setPilih] = useState<Riwayat>();
  const [yakin, setYakin] = useState(false);

  useEffect(() => {
    void daftarRiwayat().then(setIsi);
    void daftarTautan().then(setTautan);
  }, []);

  const berkas = pilih
    ? [
        new File([pilih.gambar], `ciiis-${new Date(pilih.dibuat).toLocaleDateString("sv-SE")}.jpg`, {
          type: "image/jpeg",
        }),
      ]
    : [];
  const buka = async (r: Riwayat) => {
    const rancangan = await isiRiwayat(r.id);
    if (!rancangan) return kabari("Isinya sudah tidak ada di browser ini.");
    useSesi.getState().buka(r.id, r.dibuat, rancangan);
    router.push("/foto/hasil");
  };
  const buang = async (r: Riwayat) => {
    await hapusRiwayat(r.id);
    setIsi((x) => x?.filter((y) => y.id !== r.id));
    setPilih(undefined);
  };

  if (!isi) return <div className="min-h-[60svh]" />;
  return (
    <>
      {tautan.length ? (
        <section className="mt-10 max-w-200">
          <h2 className="text-2xl md:text-3xl">Tautan yang masih hidup</h2>
          <ul className="mt-3 border-t-2 border-tinta">
            {tautan.map((t) => (
              <li key={t.kunci} className="flex items-center gap-4 border-b-2 border-abu py-3">
                <a href={t.alamat} className="min-w-0 flex-1 hover:underline">
                  <span className="block truncate text-lg font-bold">{t.nama}</span>
                  <span className="text-sm text-arang">
                    {t.jenis === "sebelahan" ? "Sebelahan" : "Hajatan"}, hilang {sisaWaktu(t.habis)}
                  </span>
                </a>
                <Tombol
                  ragam="polos"
                  ukuran="ikon"
                  aria-label={`Lupakan tautan ${t.nama}`}
                  onClick={() => {
                    void hapusTautan(t.kunci);
                    setTautan((x) => x.filter((y) => y.kunci !== t.kunci));
                  }}
                >
                  <Trash2 />
                </Tombol>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {isi.length ? (
        <>
          <ul className="mt-10 columns-2 gap-4 sm:columns-3 md:columns-5 md:gap-6 lg:columns-6">
            {isi.map((r) => (
              <li key={r.id} className="mb-5 break-inside-avoid md:mb-7">
                <button
                  type="button"
                  onClick={() => setPilih(r)}
                  className="group block w-full rounded-sm text-left"
                >
                  <span
                    className="block overflow-hidden bg-abu shadow-[0_4px_12px_rgb(20_20_20/.15)] transition-[rotate] duration-300 ease-pantul group-hover:-rotate-2"
                    style={{ aspectRatio: `${r.w}/${r.h}` }}
                  >
                    <GambarRiwayat r={r} className="block size-full" />
                  </span>
                  <span className="mt-2 block leading-tight font-bold">{r.judul}</span>
                  <span className="text-sm text-arang">{tanggalPanjang(new Date(r.dibuat))}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-center gap-4 border-t-2 border-tinta pt-6">
            <p className="min-w-60 flex-1 text-arang">
              Semua ini cuma ada di browser HP ini. Kalau riwayat browsernya dihapus, fotonya ikut hilang.
            </p>
            {yakin ? (
              <div className="flex gap-2">
                <Tombol
                  ukuran="kecil"
                  className="bg-merah hover:bg-merah-tua"
                  onClick={() => {
                    void kosongkanRiwayat();
                    setIsi([]);
                  }}
                >
                  Ya, hapus semua
                </Tombol>
                <Tombol ragam="redup" ukuran="kecil" onClick={() => setYakin(false)}>
                  Batal
                </Tombol>
              </div>
            ) : (
              <Tombol ragam="garis" ukuran="kecil" onClick={() => setYakin(true)}>
                Hapus semua
              </Tombol>
            )}
          </div>
        </>
      ) : (
        <div className="mt-10 grid justify-items-start gap-5 bg-abu p-6 md:flex md:items-end md:gap-10 md:p-10 md:pb-0">
          <Gambar
            kotak="-60 -62 120 92"
            isi={isiOrang({ gaya: "poni", baju: "#DB1514", muka: "senyum", tangan: "peace" })}
            className="hidup h-32 w-auto md:order-2 md:ml-auto md:h-50"
          />
          <div className="md:pb-10">
            <p className="font-judul text-3xl leading-none font-extrabold tracking-tight md:text-4xl">
              Masih kosong.
            </p>
            <p className="mt-3 max-w-90 text-arang">
              Strip yang kamu simpan otomatis muncul di sini, lengkap dengan hiasannya, jadi bisa diubah lagi.
            </p>
            <Tautan href="/foto" className="mt-5">
              Mulai foto
            </Tautan>
          </div>
        </div>
      )}

      {pilih ? (
        <Lembar
          buka
          tutup={() => setPilih(undefined)}
          judul={pilih.judul}
          keterangan={tanggalPanjang(new Date(pilih.dibuat))}
        >
          <div className="flex h-[46svh] items-center justify-center rounded-md bg-abu p-4">
            <GambarRiwayat r={pilih} className="max-h-full max-w-full object-contain" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Tombol onClick={() => void buka(pilih)} className="col-span-2">
              <Pencil />
              Hias lagi
            </Tombol>
            {navigator.canShare?.({ files: berkas }) ? (
              <Tombol ragam="redup" onClick={() => void navigator.share({ files: berkas }).catch(() => {})}>
                <Share />
                Kirim
              </Tombol>
            ) : null}
            <Tombol ragam="redup" onClick={() => void unduhBerkas(berkas, "ciiis.zip")}>
              <Download />
              Unduh
            </Tombol>
            <Tombol ragam="redup" onClick={() => void buang(pilih)}>
              <Trash2 />
              Hapus
            </Tombol>
          </div>
        </Lembar>
      ) : null}
    </>
  );
}

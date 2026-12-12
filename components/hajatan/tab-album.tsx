"use client";

import { Copy, Download, Eye, EyeOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { Gambar } from "@/components/gambar";
import { Pilihan } from "@/components/ui/isian";
import { kabari } from "@/components/ui/kabar";
import { Lembar } from "@/components/ui/lembar";
import { Tombol } from "@/components/ui/tombol";
import type { Acara, StripAcara } from "@/lib/acara";
import { ambilGambar, hapusStrip, sembunyikanStrip, unduhSemua } from "@/lib/hajatan";
import { pesanGalat } from "@/lib/minta";
import { isiOrang } from "@/lib/seni/orang";
import { unduhBerkas } from "@/lib/unduh";
import { DaftarStrip } from "./kartu-strip";

const LIHAT = [
  { id: "strip", nama: "Strip" },
  { id: "ucapan", nama: "Ucapan" },
] as const;

export function TabAlbum({
  acara,
  kunci,
  strip,
  setStrip,
  keKartu,
}: {
  acara: Acara;
  kunci: string;
  strip: StripAcara[];
  setStrip: (f: (x: StripAcara[] | undefined) => StripAcara[] | undefined) => void;
  keKartu: () => void;
}) {
  const [lihat, setLihat] = useState<(typeof LIHAT)[number]["id"]>("strip");
  const [pilih, setPilih] = useState<string>();
  const [yakin, setYakin] = useState(false);
  const [maju, setMaju] = useState<number | null>(null);
  const buka = strip.find((s) => s.id === pilih);
  const ucapan = strip.filter((s) => s.ucapan);
  const tutup = () => {
    setPilih(undefined);
    setYakin(false);
  };

  if (!strip.length)
    return (
      <div className="grid justify-items-start gap-6 bg-abu p-6 md:flex md:items-end md:p-10 md:pb-0">
        <div className="md:flex-1 md:pb-10">
          <h2 className="text-4xl md:text-6xl">Belum ada yang foto.</h2>
          <p className="mt-3 max-w-105 text-lg leading-snug text-arang">
            Taruh kartu QR di meja tamu, atau kirim tautannya ke grup. Strip yang masuk langsung muncul di
            sini.
          </p>
          <Tombol className="mt-6" onClick={keKartu}>
            Siapkan kartu QR
          </Tombol>
        </div>
        <Gambar
          kotak="-60 -62 120 92"
          isi={isiOrang({ gaya: "cepol", baju: "#7A2230", muka: "senyum", tangan: "angkat" })}
          className="hidup h-40 w-auto md:h-60"
        />
      </div>
    );

  const semua = async () => {
    setMaju(0);
    try {
      const zip = await unduhSemua(strip, setMaju);
      await unduhBerkas([new File([zip], `album ${acara.nama}.zip`)], "album.zip");
    } catch {
      kabari("Unduhannya terputus. Coba lagi, ya.");
    } finally {
      setMaju(null);
    }
  };
  const sembunyi = async (s: StripAcara) => {
    const jadi = !s.sembunyi;
    setStrip((x) => x?.map((y) => (y.id === s.id ? { ...y, sembunyi: jadi } : y)));
    try {
      await sembunyikanStrip(acara.id, s.id, kunci, jadi);
      kabari(jadi ? "Disembunyikan dari tamu dan layar besar." : "Kelihatan lagi.");
    } catch (e) {
      setStrip((x) => x?.map((y) => (y.id === s.id ? { ...y, sembunyi: !jadi } : y)));
      kabari(pesanGalat(e));
    }
  };
  const buang = async (s: StripAcara) => {
    try {
      await hapusStrip(acara.id, s.id, kunci);
      setStrip((x) => x?.filter((y) => y.id !== s.id));
      tutup();
    } catch (e) {
      kabari(pesanGalat(e));
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Pilihan label="Yang ditampilkan" pilihan={LIHAT} nilai={lihat} ubah={setLihat} />
        {lihat === "ucapan" && ucapan.length ? (
          <Tombol
            ragam="garis"
            ukuran="kecil"
            className="ml-auto"
            onClick={() =>
              void navigator.clipboard
                .writeText(ucapan.map((s) => `${s.nama || "Tanpa nama"}: ${s.ucapan}`).join("\n"))
                .then(() => kabari("Semua ucapan tersalin."))
            }
          >
            <Copy />
            Salin semua
          </Tombol>
        ) : null}
        {lihat === "strip" ? (
          <Tombol
            ragam="garis"
            ukuran="kecil"
            className="ml-auto tabular-nums"
            sibuk={maju !== null}
            onClick={() => void semua()}
          >
            <Download />
            {maju === null ? "Unduh semua" : `Mengunduh ${Math.round(maju * 100)}%`}
          </Tombol>
        ) : null}
      </div>
      {lihat === "strip" ? (
        <DaftarStrip
          strip={strip}
          pilih={(s) => setPilih(s.id)}
          tanda={(s) => (s.sembunyi ? "Disembunyikan" : null)}
          className="mt-6 lg:columns-4 xl:columns-5"
        />
      ) : ucapan.length ? (
        <ul className="mt-6 max-w-200 border-t-2 border-tinta">
          {ucapan.map((s) => (
            <li key={s.id} className="flex gap-4 border-b-2 border-abu py-4">
              <button
                type="button"
                onClick={() => setPilih(s.id)}
                aria-label={`Buka strip ${s.nama || "tanpa nama"}`}
                className="h-24 w-10 shrink-0 self-start rounded-sm"
              >
                <img src={s.kecil} alt="" loading="lazy" className="size-full object-cover object-top" />
              </button>
              <div className="min-w-0">
                <p className="text-xl leading-snug font-semibold break-words">{s.ucapan}</p>
                <p className="mt-1.5 text-arang">
                  {s.nama || "Tanpa nama"}
                  {s.sembunyi ? ", disembunyikan" : ""}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-lg text-arang">Belum ada tamu yang menulis ucapan.</p>
      )}

      {buka ? (
        <Lembar buka tutup={tutup} judul={buka.nama || "Tanpa nama"} keterangan={buka.ucapan}>
          <div className="flex h-[50svh] items-center justify-center rounded-md bg-abu p-4">
            <img src={buka.besar} alt="" className="max-h-full max-w-full object-contain" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Tombol
              className="col-span-2"
              onClick={() =>
                void ambilGambar(buka)
                  .then((f) => unduhBerkas([f], "strip.zip"))
                  .catch(() => kabari("Gambarnya gagal diambil. Coba lagi, ya."))
              }
            >
              <Download />
              Unduh
            </Tombol>
            <Tombol ragam="redup" onClick={() => void sembunyi(buka)}>
              {buka.sembunyi ? <Eye /> : <EyeOff />}
              {buka.sembunyi ? "Tampilkan" : "Sembunyikan"}
            </Tombol>
            {yakin ? (
              <Tombol className="bg-merah hover:bg-merah-tua" onClick={() => void buang(buka)}>
                Ya, hapus
              </Tombol>
            ) : (
              <Tombol ragam="redup" onClick={() => setYakin(true)}>
                <Trash2 />
                Hapus
              </Tombol>
            )}
          </div>
        </Lembar>
      ) : null}
    </>
  );
}

"use client";

import { Copy, FileDown, ImageDown, Send } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Gambar } from "@/components/gambar";
import { Kolom } from "@/components/ui/isian";
import { kabari } from "@/components/ui/kabar";
import { Tombol } from "@/components/ui/tombol";
import { warnaAcara, type Acara } from "@/lib/acara";
import { bagikanTautan, salinTautan } from "@/lib/bagikan";
import { FRAME } from "@/lib/frame";
import { AJAKAN, kartuMeja, UKURAN_KARTU } from "@/lib/seni/kartu";
import { unduhBerkas } from "@/lib/unduh";

export function TabKartu({ acara, tautan }: { acara: Acara; tautan: string }) {
  const w = warnaAcara(acara);
  const KERTAS = [
    { nama: "Kuning", kertas: "#FFC414", teks: "#141414" },
    { nama: "Ikut warna frame", kertas: w.kertas, teks: w.teks },
    { nama: "Putih", kertas: "#FFFFFF", teks: "#141414" },
    { nama: "Marun", kertas: "#7A2230", teks: "#FFF7DF" },
    { nama: "Hitam", kertas: "#141414", teks: "#FFFFFF" },
  ].filter((k, i, s) => s.findIndex((x) => x.kertas === k.kertas) === i);
  const [ajakan, setAjakan] = useState<string>(AJAKAN[0]);
  const [warna, setWarna] = useState(0);
  const [sibuk, setSibuk] = useState("");
  const isi = {
    tautan,
    ajakan: ajakan.trim() || AJAKAN[0],
    nama: acara.nama,
    keterangan: acara.keterangan,
    kertas: KERTAS[warna].kertas,
    teks: KERTAS[warna].teks,
    jumlah: FRAME[acara.frame].jumlah,
  };
  const tampil = useDeferredValue(isi);
  const nama = `kartu QR ${acara.nama}`;

  const unduh = async (jenis: "4" | "1" | "gambar") => {
    setSibuk(jenis);
    try {
      const { jpegKartu, pdfKartu } = await import("@/lib/mesin/kartu");
      const berkas =
        jenis === "gambar"
          ? new File([await jpegKartu(isi)], `${nama}.jpg`, { type: "image/jpeg" })
          : new File(
              [await pdfKartu(isi, jenis === "4" ? 4 : 1, nama)],
              `${nama}${jenis === "4" ? " isi 4" : " besar"}.pdf`,
              { type: "application/pdf" },
            );
      await unduhBerkas([berkas], "kartu.zip");
    } catch {
      kabari("Berkasnya gagal dibuat. Coba sekali lagi, ya.");
    } finally {
      setSibuk("");
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)] lg:gap-14">
      <div className="grid place-items-center bg-abu p-7 md:p-12 lg:order-2 lg:self-start lg:bg-transparent lg:p-0">
        <Gambar
          kotak={`0 0 ${UKURAN_KARTU.w} ${UKURAN_KARTU.h}`}
          isi={kartuMeja(tampil)}
          judul={`Kartu meja dengan kode QR ke halaman foto ${acara.nama}`}
          className="h-auto w-full max-w-100 shadow-[0_10px_26px_rgb(20_20_20/.18)]"
        />
      </div>
      <div className="grid content-start gap-7">
        <div>
          <h2 className="text-3xl md:text-4xl">Kartu buat di meja</h2>
          <p className="mt-2 max-w-120 text-arang">
            Cetak di kertas A4 biasa, 100% tanpa dikecilkan. Yang isi empat tinggal dipotong di garisnya.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Tombol ragam="kuning" sibuk={!!sibuk} onClick={() => void unduh("4")}>
              <FileDown />
              PDF isi 4 kartu
            </Tombol>
            <Tombol ragam="garis" sibuk={!!sibuk} onClick={() => void unduh("1")}>
              <FileDown />
              PDF 1 kartu besar
            </Tombol>
            <Tombol ragam="garis" sibuk={!!sibuk} onClick={() => void unduh("gambar")}>
              <ImageDown />
              Gambar
            </Tombol>
          </div>
        </div>
        <div>
          <p className="text-[15px] font-bold">Kertas</p>
          <div role="radiogroup" aria-label="Warna kertas" className="mt-2 flex gap-3">
            {KERTAS.map((k, i) => (
              <button
                key={k.kertas}
                type="button"
                role="radio"
                aria-checked={i === warna}
                aria-label={k.nama}
                onClick={() => setWarna(i)}
                className="size-10 rounded-full border-2 border-white outline-2 outline-perak aria-checked:outline-[3px] aria-checked:outline-tinta"
                style={{ background: k.kertas }}
              />
            ))}
          </div>
        </div>
        <div>
          <Kolom
            label="Ajakan di kartu"
            value={ajakan}
            maxLength={42}
            autoComplete="off"
            onChange={(e) => setAjakan(e.target.value)}
          />
          <div className="mt-2.5 flex flex-wrap gap-2">
            {AJAKAN.map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={a === ajakan}
                onClick={() => setAjakan(a)}
                className="rounded-full bg-abu px-3.5 py-1.5 text-left text-[15px] font-semibold aria-pressed:bg-tinta aria-pressed:text-white"
              >
                {a}
              </button>
            ))}
          </div>
        </div>
        <div className="border-t-2 border-tinta pt-6">
          <h2 className="text-2xl">Atau kirim tautannya</h2>
          <p className="mt-2 text-lg font-semibold break-all">{tautan}</p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <Tombol
              ukuran="kecil"
              onClick={() => void bagikanTautan(`Foto dulu di ${acara.nama}, langsung dari HP-mu.`, tautan)}
            >
              <Send />
              Kirim ke tamu
            </Tombol>
            <Tombol ragam="garis" ukuran="kecil" onClick={() => void salinTautan(tautan)}>
              <Copy />
              Salin
            </Tombol>
          </div>
        </div>
      </div>
    </div>
  );
}

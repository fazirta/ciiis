"use client";

import { Copy, Download, Share } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useBlobUrl } from "@/components/use-blob-url";
import { Pilihan } from "@/components/ui/isian";
import { kabari } from "@/components/ui/kabar";
import { Lembar } from "@/components/ui/lembar";
import { Tombol } from "@/components/ui/tombol";
import { cn } from "@/lib/kelas";
import { FRAME } from "@/lib/frame";
import { jpegCetak, jpegSatuan, jpegStory, jpegStrip, LATAR_STORY, type IdLatar } from "@/lib/mesin/keluaran";
import { NASKAH } from "@/lib/naskah";
import { dalamAplikasi, sistem } from "@/lib/peramban";
import { gambarFrame, type Rancangan } from "@/lib/rancangan";
import { useSesi } from "@/lib/sesi";
import { simpanRiwayat } from "@/lib/simpanan";
import { salinGambar, unduhBerkas } from "@/lib/unduh";

const JENIS = [
  { id: "strip", nama: "Strip", keterangan: "Utuh, siap ditempel di chat." },
  { id: "story", nama: "Story", keterangan: "Pas satu layar buat status WA, Instagram, dan TikTok." },
  { id: "video", nama: "Video", keterangan: "Momen sebelum cekreknya ikut." },
  { id: "cetak", nama: "Cetak", keterangan: "Ukuran 4R, 300 dpi. Bawa ke tukang cetak foto mana saja." },
  { id: "satuan", nama: "Satuan", keterangan: "Fotonya satu-satu, tanpa frame." },
] as const;
type IdJenis = (typeof JENIS)[number]["id"];

const pakaiLatar = (j: IdJenis) => j === "story" || j === "video";
const namaDasar = (r: Rancangan) => {
  const n = r.naskah ?? (r.frame === "kustom" ? "frame" : r.frame);
  return `ciiis-${n}-${new Date().toLocaleDateString("sv-SE")}`;
};

function Lihat({ berkas, jenis, className }: { berkas: File; jenis: IdJenis; className?: string }) {
  const url = useBlobUrl(berkas);
  if (!url) return null;
  if (jenis === "video")
    return <video src={url} autoPlay loop muted playsInline controls className={cn("bg-abu", className)} />;
  return <img src={url} alt={`Hasil ${jenis}`} className={className} />;
}

export function LembarSimpan({ rancangan: r, tutup }: { rancangan: Rancangan; tutup: () => void }) {
  const [jenis, setJenis] = useState<IdJenis>("strip");
  const [latar, setLatar] = useState<IdLatar>("belah");
  const [jadi, setJadi] = useState<Record<string, File[]>>({});
  const [gagal, setGagal] = useState<string | null>(null);
  const [maju, setMaju] = useState(0);
  const [sudah, setSudah] = useState(false);
  const tercatat = useRef(false);
  const s = useMemo(() => sistem(), []);
  const kunci = pakaiLatar(jenis) ? `${jenis}-${latar}` : jenis;
  const berkas = jadi[kunci];
  const bisaBagi = !!berkas && !!navigator.canShare?.({ files: berkas });
  const pilihan = JENIS.find((j) => j.id === jenis)!;

  useEffect(() => {
    if (berkas) return;
    const c = new AbortController();
    const dasar = namaDasar(r);
    const jpg = (b: Blob, akhiran = "") => new File([b], `${dasar}${akhiran}.jpg`, { type: "image/jpeg" });
    const buat = async (): Promise<File[]> => {
      if (jenis === "strip") return [jpg(await jpegStrip(r))];
      if (jenis === "story") return [jpg(await jpegStory(r, latar), "-story")];
      if (jenis === "cetak") return [jpg(await jpegCetak(r), "-4r")];
      if (jenis === "satuan") return (await jpegSatuan(r)).map((b, i) => jpg(b, `-${i + 1}`));
      const { buatVideo } = await import("@/lib/mesin/video");
      const b = await buatVideo(r, { latar, sinyal: c.signal, maju: setMaju });
      return [new File([b], `${dasar}.${b.type.includes("webm") ? "webm" : "mp4"}`, { type: b.type })];
    };
    void Promise.resolve()
      .then(() => {
        setGagal(null);
        setMaju(0);
        return buat();
      })
      .then((f) => {
        if (!c.signal.aborted) setJadi((x) => ({ ...x, [kunci]: f }));
      })
      .catch(() => {
        if (!c.signal.aborted) setGagal(kunci);
      });
    return () => c.abort();
  }, [berkas, jenis, kunci, latar, r]);

  useEffect(() => {
    const strip = jadi.strip?.[0];
    if (!strip || tercatat.current) return;
    tercatat.current = true;
    const { id, dibuat } = useSesi.getState();
    const g = gambarFrame(r);
    const judul = r.naskah
      ? NASKAH[r.naskah].nama
      : r.frame === "kustom"
        ? (r.kustom?.nama ?? "Frame sendiri")
        : FRAME[r.frame].nama;
    void simpanRiwayat({ id, dibuat, judul, gambar: strip, w: g.w, h: g.h }, r);
  }, [jadi, r]);

  const kirim = async () => {
    try {
      await navigator.share({ files: berkas });
      setSudah(true);
    } catch (e) {
      if ((e as Error).name !== "AbortError") kabari("Menu berbaginya tidak mau terbuka. Coba unduh saja.");
    }
  };
  const unduh = async () => {
    await unduhBerkas(berkas, `${namaDasar(r)}.zip`);
    setSudah(true);
    kabari(s === "lain" ? "Tersimpan di folder unduhan." : "Tersimpan. Cek galeri atau folder unduhanmu.");
  };
  const salin = () =>
    salinGambar(berkas[0])
      .then(() => kabari("Gambarnya tersalin. Tempel di chat, ya."))
      .catch(() => kabari("Browser ini belum bisa menyalin gambar."));

  const bagiDulu = s === "ios" && bisaBagi;
  return (
    <Lembar
      buka
      tutup={tutup}
      judul={sudah ? "Beres. Mau foto lagi?" : "Jadi! Disimpan atau langsung dikirim?"}
      lebar="lapang"
      className="grid gap-4 md:grid-cols-[minmax(0,1fr)_320px] md:gap-8"
    >
      <div className="flex h-[40svh] min-h-60 items-center justify-center overflow-hidden rounded-md bg-abu p-3 md:h-[62svh] md:p-5">
        {gagal === kunci ? (
          <div className="max-w-72 text-center">
            <p className="font-bold">Yang ini gagal dibuat.</p>
            <p className="mt-1 text-[15px] text-arang">
              {jenis === "video"
                ? "Browser ini belum bisa membuat video. Coba di Chrome atau Safari terbaru."
                : "Coba tutup aplikasi lain dulu, lalu ulangi."}
            </p>
            <Tombol ragam="garis" ukuran="kecil" className="mt-3" onClick={() => setGagal(null)}>
              Mengerti
            </Tombol>
          </div>
        ) : !berkas ? (
          <div className="grid w-52 justify-items-center gap-3 text-center text-[15px] font-semibold">
            <span className="h-2 w-full overflow-hidden rounded-full bg-perak">
              <span
                className={cn(
                  "block h-full rounded-full bg-tinta",
                  jenis === "video" ? "transition-[width] duration-200" : "w-1/3 animate-[bolak_1s_infinite]",
                )}
                style={jenis === "video" ? { width: `${Math.max(6, maju * 100)}%` } : undefined}
              />
            </span>
            {jenis === "video" ? "Videonya dirangkai di HP kamu" : "Sebentar, dicetak dulu"}
          </div>
        ) : berkas.length > 1 ? (
          <div className="grid size-full grid-cols-2 place-content-center gap-2">
            {berkas.map((f) => (
              <Lihat key={f.name} berkas={f} jenis={jenis} className="max-h-[26svh] w-full object-contain" />
            ))}
          </div>
        ) : (
          <Lihat
            key={kunci}
            berkas={berkas[0]}
            jenis={jenis}
            className="max-h-full max-w-full animate-[masuk_.3s_var(--ease-keluar)] object-contain"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="-mx-5 [scrollbar-width:none] overflow-x-auto px-5 md:mx-0 md:px-0">
          <Pilihan
            label="Bentuk berkas"
            pilihan={JENIS}
            nilai={jenis}
            ubah={setJenis}
            className="min-w-max md:grid md:w-full md:min-w-0 md:grid-cols-3 md:rounded-lg"
          />
        </div>
        <p className="text-[15px] leading-snug text-arang">{pilihan.keterangan}</p>
        {pakaiLatar(jenis) ? (
          <div className="flex gap-2.5">
            {LATAR_STORY.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-label={`Latar ${l.nama}`}
                aria-pressed={l.id === latar}
                onClick={() => setLatar(l.id)}
                className="flex size-9 overflow-hidden rounded-full border-2 border-white outline-2 outline-perak aria-pressed:outline-[3px] aria-pressed:outline-tinta"
              >
                {l.warna.map((c) => (
                  <span key={c} className="h-full flex-1" style={{ background: c }} />
                ))}
              </button>
            ))}
          </div>
        ) : null}
        <div className="mt-auto grid gap-2.5">
          {bagiDulu ? (
            <>
              <Tombol ragam="kuning" ukuran="besar" onClick={() => void kirim()}>
                <Share />
                Simpan atau kirim
              </Tombol>
              <p className="text-center text-sm text-arang">
                Pilih {jenis === "video" ? "Simpan Video" : "Simpan Gambar"} supaya masuk ke galeri.
              </p>
            </>
          ) : (
            <Tombol ragam="kuning" ukuran="besar" disabled={!berkas} onClick={() => void unduh()}>
              <Download />
              {s === "lain" ? "Unduh" : "Simpan ke HP"}
            </Tombol>
          )}
          {bagiDulu ? (
            <Tombol ragam="polos" ukuran="kecil" onClick={() => void unduh()}>
              Simpan sebagai berkas
            </Tombol>
          ) : bisaBagi ? (
            <Tombol ragam="garis" ukuran="besar" onClick={() => void kirim()}>
              <Share />
              Kirim
            </Tombol>
          ) : berkas?.length === 1 && jenis !== "video" && s === "lain" ? (
            <Tombol ragam="garis" ukuran="besar" onClick={() => void salin()}>
              <Copy />
              Salin gambar
            </Tombol>
          ) : null}
          {dalamAplikasi() && berkas ? (
            <p className="text-center text-sm text-arang">
              Tombolnya tidak jalan? Tekan lama gambarnya, lalu pilih simpan.
            </p>
          ) : null}
          {sudah ? (
            <Link href="/foto" className="py-2 text-center font-bold underline underline-offset-4">
              Foto lagi
            </Link>
          ) : null}
        </div>
      </div>
    </Lembar>
  );
}

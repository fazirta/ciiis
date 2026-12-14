"use client";

import { ImagePlus, RefreshCw, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FotoKecil } from "@/components/foto-kecil";
import { Gambar } from "@/components/gambar";
import { kabari } from "@/components/ui/kabar";
import { kelasTombol } from "@/components/ui/tombol";
import { DURASI, useAtur } from "@/lib/atur";
import { cn } from "@/lib/kelas";
import { fotoBaru } from "@/lib/mesin/foto";
import type { Foto } from "@/lib/rancangan";
import { bacakan, bangunkanSuara, bip, cekrek, diamkan } from "@/lib/suara";
import { tunggu } from "@/lib/tunggu";
import { AmbilGaleri } from "./ambil-galeri";
import { AturKamera } from "./atur-kamera";
import { Izin } from "./izin";
import { rekamKlip } from "./rekam-klip";
import { TombolJepret } from "./tombol-jepret";
import { useKamera } from "./use-kamera";

export type Bidang = { w: number; h: number; r?: number };
export type Samping = { posisi: "kiri" | "kanan"; isi: (i: number) => ReactNode };
type Props = {
  judul: string;
  tutup: string | (() => void);
  foto: readonly (Foto | undefined)[];
  jumlah: number;
  hanya?: number;
  bidang: (i: number) => Bidang;
  arahan: (i: number) => string;
  prop?: (i: number) => { kotak: string; isi: string } | null;
  adegan?: (i: number) => Foto["adegan"];
  sakelarAdegan?: { aktif: boolean; ubah: (b: boolean) => void };
  samping?: Samping;
  catatan: string;
  simpan: (i: number, f: Foto) => void;
  selesai: () => void;
};
type Fase = "siap" | "aba" | "hitung" | "beku";

const INTIP = 0.42;
const IKON = { ragam: "polos", ukuran: "ikon" } as const;

export function LayarKamera(p: Props) {
  const atur = useAtur();
  const kamera = useKamera();
  const { status, nyalakan, video } = kamera;
  const kosong = Array.from({ length: p.jumlah }, (_, i) => i).filter((i) => !p.foto[i]);
  const [pilih, setPilih] = useState<number | null>(p.hanya ?? null);
  const [fase, setFase] = useState<Fase>("siap");
  const [jalan, setJalan] = useState(0);
  const [angka, setAngka] = useState(0);
  const [kilat, setKilat] = useState(0);
  const [bukaAtur, setBukaAtur] = useState(false);
  const kendali = useRef<AbortController | null>(null);

  const ke = fase === "siap" ? (pilih ?? kosong[0] ?? p.jumlah - 1) : jalan;
  const bidang = p.bidang(ke);
  const prop = p.prop?.(ke);
  const cermin = kamera.depan && atur.cermin;
  const lampu = atur.lampu && kamera.depan && status === "nyala";
  const penuh = kosong.length === 0;
  const { samping } = p;

  useEffect(() => {
    void useAtur.persist.rehydrate();
    let batal = false;
    const izin = async () => {
      if (!useAtur.getState().pernahIzin) return;
      const q = await navigator.permissions?.query({ name: "camera" as PermissionName }).catch(() => null);
      if (!batal && q?.state !== "denied") void nyalakan();
    };
    void izin();
    return () => {
      batal = true;
      kendali.current?.abort();
      diamkan();
    };
  }, [nyalakan]);

  useEffect(() => {
    if (status === "nyala") useAtur.getState().ubah({ pernahIzin: true });
  }, [status]);

  const jepret = async (i: number, sinyal: AbortSignal) => {
    const v = video.current;
    if (!v?.videoWidth) throw new Error("Video belum siap");
    const { hitung, bunyi, bacakan: suara } = useAtur.getState();
    const teks = p.arahan(i);
    setJalan(i);
    setFase("aba");
    if (suara) bacakan(teks);
    await tunggu(suara ? 1900 : 1300, sinyal);
    setFase("hitung");
    const rekaman = rekamKlip(v);
    try {
      for (let d: number = hitung; d > 0; d--) {
        setAngka(d);
        if (bunyi) bip(d === 1 ? 1180 : 780);
        await tunggu(1000, sinyal);
      }
    } catch (e) {
      rekaman.batal();
      throw e;
    }
    const klip = rekaman.selesai();
    if (bunyi) cekrek();
    navigator.vibrate?.(35);
    setKilat((k) => k + 1);
    setFase("beku");
    v.pause();
    try {
      const f = await fotoBaru(v, v.videoWidth, v.videoHeight, cermin, p.adegan?.(i) ?? null);
      p.simpan(i, { ...f, klip });
      await tunggu(850, sinyal);
    } finally {
      void v.play().catch(() => {});
    }
  };

  const mulai = async () => {
    if (kendali.current) {
      kendali.current.abort();
      return;
    }
    bangunkanSuara();
    if (penuh && pilih === null) return p.selesai();
    const c = new AbortController();
    kendali.current = c;
    const urutan = pilih !== null ? [pilih] : atur.berurutan ? kosong : kosong.slice(0, 1);
    const sisa = kosong.filter((i) => !urutan.includes(i)).length;
    try {
      for (const i of urutan) await jepret(i, c.signal);
      if (p.hanya !== undefined || sisa === 0) p.selesai();
      else setPilih(null);
    } catch (e) {
      if ((e as Error).name !== "AbortError") kabari("Jepretannya gagal. Coba sekali lagi, ya.");
    } finally {
      kendali.current = null;
      setFase("siap");
      setAngka(0);
    }
  };

  const dariGaleri = (hasil: Foto[]) => {
    const tujuan = pilih !== null ? [pilih] : kosong;
    hasil.slice(0, tujuan.length).forEach((f, n) => p.simpan(tujuan[n], f));
    setPilih(null);
    if (p.hanya !== undefined || hasil.length >= kosong.length) p.selesai();
    else kabari(`Tinggal ${kosong.length - hasil.length} foto lagi.`);
  };

  const rasioSendiri = bidang.w / bidang.h;
  const sudut = bidang.r ? `${(bidang.r / bidang.w) * 100}% / ${(bidang.r / bidang.h) * 100}%` : undefined;
  const galeri = (ukuran: "besar" | "kecil") => (
    <AmbilGaleri
      maks={pilih !== null ? 1 : kosong.length || 1}
      adegan={(n) => p.adegan?.(pilih ?? kosong[n] ?? 0) ?? null}
      hasil={dariGaleri}
      ragam="garis"
      ukuran={ukuran}
    >
      Pakai foto dari galeri
    </AmbilGaleri>
  );

  return (
    <main
      className={cn(
        "fixed inset-0 z-20 flex touch-manipulation flex-col overflow-hidden pt-[env(safe-area-inset-top)] pb-[max(12px,env(safe-area-inset-bottom))] transition-colors duration-200 select-none",
        "tidur:grid tidur:grid-cols-[minmax(0,1fr)_minmax(190px,24vw)] tidur:grid-rows-[auto_minmax(0,1fr)] tidur:gap-x-6 tidur:px-[max(16px,env(safe-area-inset-left))]",
        lampu ? "bg-white text-tinta" : "bg-tinta text-white",
      )}
    >
      <header className="flex h-14 shrink-0 items-center gap-1 px-2 tidur:col-span-2 tidur:px-0">
        {typeof p.tutup === "string" ? (
          <Link href={p.tutup} aria-label="Keluar dari kamera" className={kelasTombol(IKON)}>
            <X />
          </Link>
        ) : (
          <button
            type="button"
            onClick={p.tutup}
            aria-label="Keluar dari kamera"
            className={kelasTombol(IKON)}
          >
            <X />
          </button>
        )}
        <p className="min-w-0 flex-1 truncate text-center font-bold tidur:pl-1 tidur:text-left">{p.judul}</p>
        {status === "nyala" ? (
          <>
            <button
              type="button"
              disabled={fase !== "siap"}
              onClick={() => atur.ubah({ hitung: DURASI[(DURASI.indexOf(atur.hitung) + 1) % DURASI.length] })}
              aria-label={`Hitung mundur ${atur.hitung} detik, ketuk untuk ganti`}
              className={kelasTombol({ ragam: "polos", ukuran: "kecil" }, "px-3 tabular-nums")}
            >
              {atur.hitung} dtk
            </button>
            <button
              type="button"
              disabled={fase !== "siap"}
              onClick={() => setBukaAtur(true)}
              aria-label="Atur kamera"
              className={kelasTombol({ ragam: "polos", ukuran: "ikon" })}
            >
              <SlidersHorizontal />
            </button>
          </>
        ) : (
          <span className="w-12" />
        )}
      </header>

      <div
        className={cn(
          "relative flex min-h-0 flex-1 flex-col tidur:row-start-2",
          status !== "nyala" && "tidur:col-span-2",
        )}
      >
        {status === "nyala" ? (
          <div
            aria-live="assertive"
            className="[container-type:size] grid min-h-19 flex-1 place-items-center px-5 text-center tidur:[container-type:normal] tidur:min-h-0 tidur:flex-none tidur:py-3"
          >
            <div
              className={cn(
                "flex items-center gap-4",
                fase === "hitung" && "tidur:flex-row tidur:gap-4 lapang:flex-col lapang:gap-2.5",
              )}
            >
              {fase === "hitung" ? (
                <span
                  key={angka}
                  className="grid size-[min(20vw,80cqh)] shrink-0 animate-[pop_.3s_var(--ease-pantul)] place-items-center rounded-full bg-kuning font-judul text-[min(15vw,60cqh)] leading-none font-black text-tinta tabular-nums tidur:size-[clamp(40px,10vh,92px)] tidur:text-[clamp(30px,7.6vh,70px)] lapang:size-[min(24vw,14svh)] lapang:text-[min(18vw,10.5svh)]"
                >
                  {angka}
                </span>
              ) : null}
              <p
                key={`arahan-${ke}-${fase === "aba"}`}
                className={cn(
                  "font-judul leading-[1.02] font-extrabold tracking-tight text-balance tidur:text-[clamp(22px,5.6vh,54px)]",
                  fase === "hitung"
                    ? "text-left text-[min(6.6vw,30px,36cqh)] lapang:text-center"
                    : "text-[min(8.4vw,40px,36cqh)]",
                  lampu ? "text-tinta" : "text-kuning",
                  fase === "aba" && "animate-[pop_.35s_var(--ease-pantul)]",
                )}
              >
                {p.arahan(ke)}
              </p>
            </div>
          </div>
        ) : null}

        <div
          className={cn(
            "[container-type:size] grid min-h-0 place-items-center",
            status === "nyala"
              ? "flex-[0_1_auto] basis-[min(100vw/var(--rasio),58svh)] tidur:flex-1"
              : "flex-1",
          )}
          style={{ ["--rasio" as string]: samping ? rasioSendiri * (1 + INTIP) : rasioSendiri }}
        >
          {status !== "nyala" ? (
            <Izin
              status={status}
              nyalakan={() => {
                bangunkanSuara();
                void nyalakan();
              }}
              catatan={p.catatan}
              galeri={status === "http" ? null : galeri("besar")}
            />
          ) : null}
          <div
            className={cn(
              "relative overflow-hidden bg-black/40 [--intip:0.42] tidur:[--intip:1]",
              status !== "nyala" && "invisible absolute size-px",
            )}
            style={
              samping
                ? {
                    aspectRatio: `calc(${rasioSendiri} * (1 + var(--intip)))`,
                    width: `min(100cqw, calc(100cqh * ${rasioSendiri} * (1 + var(--intip))))`,
                  }
                : {
                    aspectRatio: rasioSendiri,
                    width: `min(100cqw, calc(100cqh * ${rasioSendiri}))`,
                    borderRadius: sudut,
                  }
            }
          >
            <div
              className="absolute inset-y-0"
              style={
                samping
                  ? {
                      width: "calc(100% / (1 + var(--intip)))",
                      [samping.posisi === "kiri" ? "right" : "left"]: 0,
                    }
                  : { insetInline: 0 }
              }
            >
              <video
                ref={video}
                playsInline
                muted
                autoPlay
                className={cn("size-full object-cover", cermin && "-scale-x-100")}
              />
            </div>
            {samping ? (
              <div
                className="absolute inset-y-0 overflow-hidden"
                style={{
                  width: "calc(100% * var(--intip) / (1 + var(--intip)))",
                  [samping.posisi === "kiri" ? "left" : "right"]: 0,
                }}
              >
                <div
                  className="absolute inset-y-0"
                  style={{
                    width: "calc(100% / var(--intip))",
                    [samping.posisi === "kiri" ? "right" : "left"]: 0,
                  }}
                >
                  {samping.isi(ke)}
                </div>
              </div>
            ) : null}
            {prop && p.sakelarAdegan?.aktif !== false ? (
              samping ? (
                <div
                  className="absolute inset-y-0"
                  style={{
                    width: "calc(200% / (1 + var(--intip)))",
                    [samping.posisi === "kiri" ? "right" : "left"]: 0,
                  }}
                >
                  <Gambar kotak={prop.kotak} isi={prop.isi} className="size-full" />
                </div>
              ) : (
                <Gambar
                  key={`prop-${ke}`}
                  kotak={prop.kotak}
                  isi={prop.isi}
                  className="absolute inset-0 size-full animate-[masuk_.4s_var(--ease-pantul)]"
                />
              )
            ) : null}
            {kilat ? (
              <span
                key={`kilat-${kilat}`}
                className="pointer-events-none absolute inset-0 animate-[kilat_.5s_ease-out_forwards] bg-white"
              />
            ) : null}
          </div>
        </div>
      </div>

      {status === "nyala" ? (
        <div className="flex shrink-0 flex-col gap-4 px-4 pt-4 tidur:row-start-2 tidur:min-h-0 tidur:justify-center tidur:px-0 tidur:pt-0 tidur:pb-3 short:tidur:gap-3">
          <ol className="mx-auto flex w-full max-w-90 gap-1.5 tidur:grid tidur:max-w-46 tidur:grid-cols-1 short:tidur:max-w-32 short:tidur:grid-cols-2">
            {Array.from({ length: p.jumlah }, (_, i) => {
              const f = p.foto[i];
              const b = p.bidang(i);
              return (
                <li key={i} className="min-w-0 flex-1">
                  <button
                    type="button"
                    disabled={fase !== "siap" || p.hanya !== undefined || !f}
                    onClick={() => setPilih((x) => (x === i ? null : i))}
                    aria-label={f ? `Ulang foto ${i + 1}` : `Foto ${i + 1} belum ada`}
                    aria-pressed={pilih === i}
                    className={cn(
                      "relative mx-auto block w-full max-w-full overflow-hidden bg-current/15 outline-offset-2",
                      i === ke && "outline-3 outline-kuning",
                    )}
                    style={{ aspectRatio: Math.max(1, b.w / b.h) }}
                  >
                    {f ? (
                      <span className="block size-full animate-[pop_.35s_var(--ease-pantul)]">
                        <FotoKecil foto={f} alt="" />
                      </span>
                    ) : (
                      <span className="grid size-full place-items-center font-judul text-lg font-extrabold opacity-50">
                        {i + 1}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mx-auto flex w-full max-w-90 items-center justify-between tidur:max-w-46 tidur:flex-wrap tidur:justify-center tidur:gap-x-8 tidur:gap-y-3">
            <AmbilGaleri
              polos
              maks={pilih !== null ? 1 : kosong.length || 1}
              adegan={(n) => p.adegan?.(pilih ?? kosong[n] ?? 0) ?? null}
              hasil={dariGaleri}
              className={cn(
                "grid w-16 justify-items-center gap-1 rounded-md py-1 text-sm font-bold tidur:order-2 [&_svg]:size-6.5",
                fase !== "siap" && "invisible",
              )}
            >
              <ImagePlus />
              Galeri
            </AmbilGaleri>
            <TombolJepret
              muka={fase === "beku" ? "jepret" : fase === "hitung" ? "hitung" : "siap"}
              sisa={fase === "hitung" ? (angka - 1) / atur.hitung : 1}
              label={
                fase !== "siap"
                  ? "Berhenti dulu"
                  : penuh && pilih === null
                    ? "Selesai"
                    : pilih !== null
                      ? `Ulang foto ${pilih + 1}`
                      : "Jepret"
              }
              onClick={() => void mulai()}
              className="tidur:order-1 tidur:mx-8"
            />
            <button
              type="button"
              onClick={() => void kamera.balik()}
              disabled={!kamera.bisaBalik}
              className={cn(
                "grid w-16 justify-items-center gap-1 rounded-md py-1 text-sm font-bold disabled:opacity-30 tidur:order-3 [&_svg]:size-6.5",
                fase !== "siap" && "invisible",
              )}
            >
              <RefreshCw />
              Balik
            </button>
          </div>
          <p className="-mt-2 text-center text-sm font-semibold opacity-75 tidur:mt-0">
            {fase !== "siap"
              ? "Ketuk mukanya kalau mau berhenti"
              : pilih !== null
                ? `Ketuk buat mengulang foto ${pilih + 1}`
                : penuh
                  ? "Sudah lengkap. Ketuk buat lanjut"
                  : "Lihat ke lensa, bukan ke layar"}
          </p>
        </div>
      ) : null}

      <AturKamera
        buka={bukaAtur}
        tutup={() => setBukaAtur(false)}
        depan={kamera.depan}
        senter={kamera.senter}
        ubahSenter={(b) => void kamera.nyalakanSenter(b)}
        adegan={p.sakelarAdegan}
      />
    </main>
  );
}

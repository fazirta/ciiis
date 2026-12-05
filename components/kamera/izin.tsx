"use client";

import { Copy, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { Gambar } from "@/components/gambar";
import { kabari } from "@/components/ui/kabar";
import { kelasTombol, Tombol } from "@/components/ui/tombol";
import { dalamAplikasi, sistem, tautanPeramban } from "@/lib/peramban";
import { isiOrang } from "@/lib/seni/orang";
import type { StatusKamera } from "./use-kamera";

const LANGKAH = {
  ios: "Ketuk ikon menu di kolom alamat, buka Pengaturan Situs Web, lalu ubah Kamera jadi Izinkan.",
  android: "Ketuk ikon di kiri kolom alamat, buka Izin, lalu nyalakan Kamera.",
  lain: "Klik ikon di kiri kolom alamat, lalu izinkan kamera.",
};

const PESAN: Record<Exclude<StatusKamera, "nyala">, { judul: string; isi: string }> = {
  diam: { judul: "Kami butuh kameramu sebentar.", isi: "Pilih Izinkan kalau browsernya bertanya." },
  meminta: { judul: "Pilih Izinkan, ya.", isi: "Kotaknya biasanya muncul di atas atau di tengah layar." },
  ditolak: { judul: "Kameranya masih tertutup.", isi: "" },
  kosong: {
    judul: "Kameranya tidak ketemu.",
    isi: "Perangkat ini sepertinya tidak punya kamera. Buka Ciiis di HP, atau pakai foto yang sudah ada.",
  },
  dipakai: {
    judul: "Kameranya sedang dipakai aplikasi lain.",
    isi: "Tutup dulu panggilan video atau aplikasi kameranya, lalu coba lagi.",
  },
  http: { judul: "Kamera hanya jalan lewat https.", isi: "Buka lagi alamat ini dengan awalan https." },
  gagal: {
    judul: "Kameranya tidak bisa dibuka di sini.",
    isi: "Coba buka di Chrome atau Safari versi terbaru.",
  },
};

const muka = (status: StatusKamera) =>
  isiOrang({
    gaya: "pendek",
    kacamata: true,
    baju: "#FFC414",
    muka: status === "diam" || status === "meminta" ? "senyum" : "lemes",
    tangan: status === "diam" ? "peace" : undefined,
  });

export function Izin({
  status,
  nyalakan,
  catatan,
  galeri,
}: {
  status: Exclude<StatusKamera, "nyala">;
  nyalakan: () => void;
  catatan: string;
  galeri: ReactNode;
}) {
  const app = dalamAplikasi();
  const s = sistem();
  const p = PESAN[status];
  const peramban = s === "ios" ? "Safari" : "Chrome";
  const salin = () =>
    navigator.clipboard
      .writeText(location.href)
      .then(() => kabari("Tautannya tersalin. Tempel di browser, ya."))
      .catch(() => kabari("Tidak bisa menyalin otomatis. Salin dari kolom alamat, ya."));
  return (
    <div className="flex max-w-105 flex-col items-center px-6 text-center text-balance">
      <Gambar kotak="-60 -62 120 92" isi={muka(status)} className="hidup -mb-1 h-28 w-auto short:hidden" />
      <h1 className="text-[30px] md:text-4xl">{p.judul}</h1>
      <p className="mt-3 text-[17px] leading-snug opacity-85">
        {status === "ditolak" ? LANGKAH[s] : p.isi} {status === "diam" ? catatan : null}
      </p>
      {app && status !== "meminta" ? (
        <div className="mt-5 grid justify-items-center gap-3 rounded-lg bg-white/12 p-4">
          <p className="text-[15px] leading-snug">
            Kamu membuka ini dari dalam {app}, dan kameranya sering dikunci di sini. Pindah ke {peramban}{" "}
            saja.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {s === "lain" ? null : (
              <a
                href={tautanPeramban(location.href, s)}
                className={kelasTombol({ ragam: "kuning", ukuran: "kecil" })}
              >
                <ExternalLink />
                Buka di {peramban}
              </a>
            )}
            <Tombol ragam="garis" ukuran="kecil" onClick={salin}>
              <Copy />
              Salin tautan
            </Tombol>
          </div>
        </div>
      ) : null}
      {status === "meminta" ? null : (
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {status === "http" ? null : (
            <Tombol ragam="terang" ukuran="besar" onClick={nyalakan}>
              {status === "diam" ? "Nyalakan kamera" : "Coba lagi"}
            </Tombol>
          )}
          {galeri}
        </div>
      )}
    </div>
  );
}

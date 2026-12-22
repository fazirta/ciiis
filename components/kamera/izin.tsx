"use client";

import { Copy, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { kabari } from "@/components/ui/kabar";
import { kelasTombol, Tombol } from "@/components/ui/tombol";
import { dalamAplikasi, sistem, tautanPeramban } from "@/lib/peramban";
import { AJAKAN, Ajakan } from "./ajakan";
import type { StatusKamera } from "./use-kamera";

const LANGKAH = {
  ios: "Klik ikon menu di kolom alamat, buka Pengaturan Situs Web, lalu ubah Kamera jadi Izinkan.",
  android: "Klik ikon di kiri kolom alamat, buka Izin, lalu nyalakan Kamera.",
  lain: "Klik ikon di kiri kolom alamat, lalu izinkan kamera.",
};

const PESAN: Record<Exclude<StatusKamera, "nyala">, { judul: string; isi: string }> = {
  diam: AJAKAN,
  meminta: { judul: "Klik Izinkan dulu", isi: "Biasanya muncul pop-up di atas atau di tengah layar." },
  ditolak: { judul: "Kamera belum diizinkan", isi: "" },
  kosong: {
    judul: "Kamera nggak ketemu",
    isi: "Kayaknya perangkat ini nggak punya kamera. Buka Ciiis di HP, atau pakai foto dari galeri.",
  },
  dipakai: {
    judul: "Kamera lagi dipakai aplikasi lain",
    isi: "Tutup dulu video call atau aplikasi kamera, lalu coba lagi.",
  },
  http: { judul: "Kamera cuma bisa dibuka lewat https", isi: "Buka lagi alamat ini pakai awalan https." },
  gagal: {
    judul: "Kamera nggak bisa dibuka",
    isi: "Coba pakai Chrome atau Safari versi terbaru.",
  },
};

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
      .then(() => kabari("Link disalin. Paste di browser ya."))
      .catch(() => kabari("Gagal menyalin. Salin manual dari kolom alamat ya."));
  return (
    <Ajakan
      judul={p.judul}
      senang={status === "diam" || status === "meminta"}
      melambai={status === "diam"}
      isi={
        <>
          {status === "ditolak" ? LANGKAH[s] : p.isi} {status === "diam" ? catatan : null}
        </>
      }
    >
      {app && status !== "meminta" ? (
        <div className="mt-5 grid justify-items-center gap-3 rounded-lg bg-white/12 p-4">
          <p className="text-[15px] leading-snug">
            Kamu buka ini dari {app}. Kameranya sering nggak bisa dipakai di sini, jadi mending pindah ke{" "}
            {peramban} .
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
              Salin link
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
    </Ajakan>
  );
}

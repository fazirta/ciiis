"use client";

import { Copy, ExternalLink } from "lucide-react";
import { notify } from "@/components/ui/toaster";
import { buttonClass, Button } from "@/components/ui/button";
import { inAppBrowser, currentOs, browserLink } from "@/lib/browser";
import { HEADLINES, CameraIntro } from "./camera-intro";
import type { CameraStatus } from "./use-camera";

const STEPS = {
  ios: "Klik ikon menu di kolom alamat, buka Pengaturan Situs Web, lalu ubah Kamera jadi Izinkan.",
  android: "Klik ikon di kiri kolom alamat, buka Izin, lalu nyalakan Kamera.",
  other: "Klik ikon di kiri kolom alamat, lalu izinkan kamera.",
};

const MESSAGES: Record<Exclude<CameraStatus, "on">, { title: string; content: string }> = {
  idle: HEADLINES,
  requesting: { title: "Klik Izinkan dulu", content: "Biasanya muncul pop-up di atas atau di tengah layar." },
  denied: { title: "Kamera belum diizinkan", content: "" },
  missing: {
    title: "Kamera nggak ketemu",
    content: "Kayaknya perangkat ini nggak punya kamera. Buka Ciiis di HP, atau pakai foto dari galeri.",
  },
  inUse: {
    title: "Kamera lagi dipakai aplikasi lain",
    content: "Tutup dulu video call atau aplikasi kamera, lalu coba lagi.",
  },
  http: { title: "Kamera cuma bisa dibuka lewat https", content: "Buka lagi alamat ini pakai awalan https." },
  failed: {
    title: "Kamera nggak bisa dibuka",
    content: "Coba pakai Chrome atau Safari versi terbaru.",
  },
};

export function PermissionHelp({
  status,
  onStart,
  note,
  onGallery,
}: {
  status: Exclude<CameraStatus, "on">;
  onStart: () => void;
  note: string;
  onGallery: () => void;
}) {
  const app = inAppBrowser();
  const os = currentOs();
  const p = MESSAGES[status];
  const browser = os === "ios" ? "Safari" : "Chrome";
  const copy = () =>
    navigator.clipboard
      .writeText(location.href)
      .then(() => notify("Link disalin. Paste di browser ya."))
      .catch(() => notify("Gagal menyalin. Salin manual dari kolom alamat ya."));
  return (
    <CameraIntro
      title={p.title}
      happy={status === "idle" || status === "requesting"}
      waving={status === "idle"}
      content={
        <>
          {status === "denied" ? STEPS[os] : p.content} {status === "idle" ? note : null}
        </>
      }
    >
      {app && status !== "requesting" ? (
        <div className="mt-5 grid justify-items-center gap-3 rounded-lg bg-white/12 p-4">
          <p className="text-[15px] leading-snug">
            Kamu buka ini dari {app}. Kameranya sering nggak bisa dipakai di sini, jadi mending pindah ke{" "}
            {browser}.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {os === "other" ? null : (
              <a
                href={browserLink(location.href, os)}
                className={buttonClass({ variant: "yellow", size: "small" })}
              >
                <ExternalLink />
                Buka di {browser}
              </a>
            )}
            <Button variant="outline" size="small" onClick={copy}>
              <Copy />
              Salin link
            </Button>
          </div>
        </div>
      ) : null}
      {status === "requesting" ? null : (
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {status === "http" ? null : (
            <>
              <Button variant="light" size="large" onClick={onStart}>
                {status === "idle" ? "Nyalakan kamera" : "Coba lagi"}
              </Button>
              <Button variant="outline" size="large" onClick={onGallery}>
                Pakai foto dari galeri
              </Button>
            </>
          )}
        </div>
      )}
    </CameraIntro>
  );
}

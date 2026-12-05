"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type StatusKamera = "diam" | "meminta" | "nyala" | "ditolak" | "kosong" | "dipakai" | "http" | "gagal";
type Hadap = "user" | "environment";

const SEBAB: Record<string, StatusKamera> = {
  NotAllowedError: "ditolak",
  SecurityError: "ditolak",
  NotFoundError: "kosong",
  OverconstrainedError: "kosong",
  NotReadableError: "dipakai",
  AbortError: "dipakai",
};
const UKURAN: MediaTrackConstraints = {
  width: { ideal: 1920 },
  height: { ideal: 1440 },
  frameRate: { ideal: 30 },
};

export function useKamera() {
  const video = useRef<HTMLVideoElement>(null);
  const aliran = useRef<MediaStream | null>(null);
  const giliran = useRef(0);
  const terakhir = useRef<{ hadap: Hadap; alat?: string }>({ hadap: "user" });
  const [status, setStatus] = useState<StatusKamera>("diam");
  const [depan, setDepan] = useState(true);
  const [alat, setAlat] = useState<string[]>([]);
  const [senter, setSenter] = useState<{ bisa: boolean; nyala: boolean }>({ bisa: false, nyala: false });

  const batalkan = useCallback(() => void giliran.current++, []);
  const lepas = useCallback(() => {
    aliran.current?.getTracks().forEach((t) => t.stop());
    aliran.current = null;
    if (video.current) video.current.srcObject = null;
  }, []);

  const nyalakan = useCallback(
    async (hadap: Hadap = terakhir.current.hadap, idAlat?: string) => {
      const ini = ++giliran.current;
      if (!window.isSecureContext) return setStatus("http");
      if (!navigator.mediaDevices?.getUserMedia) return setStatus("gagal");
      lepas();
      setStatus("meminta");
      terakhir.current = { hadap, alat: idAlat };
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            ...UKURAN,
            ...(idAlat ? { deviceId: { exact: idAlat } } : { facingMode: { ideal: hadap } }),
          },
        });
        if (ini !== giliran.current) return s.getTracks().forEach((t) => t.stop());
        const jalur = s.getVideoTracks()[0];
        const v = video.current;
        aliran.current = s;
        if (v) {
          v.srcObject = s;
          await v.play().catch(() => {});
        }
        if (ini !== giliran.current) return;
        const arah = jalur.getSettings().facingMode;
        setDepan(arah ? arah !== "environment" : hadap === "user" || Boolean(idAlat));
        const bisa = Boolean((jalur.getCapabilities?.() as { torch?: boolean } | undefined)?.torch);
        setSenter({ bisa, nyala: false });
        setStatus("nyala");
        const daftar = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        if (ini === giliran.current)
          setAlat(daftar.filter((d) => d.kind === "videoinput").map((d) => d.deviceId));
      } catch (e) {
        if (ini !== giliran.current) return;
        lepas();
        setStatus(SEBAB[(e as DOMException).name] ?? "gagal");
      }
    },
    [lepas],
  );

  const balik = useCallback(() => {
    const layarSentuh = matchMedia("(pointer: coarse)").matches;
    if (layarSentuh) return nyalakan(terakhir.current.hadap === "user" ? "environment" : "user");
    const kini = aliran.current?.getVideoTracks()[0]?.getSettings().deviceId;
    const i = alat.indexOf(kini ?? "");
    return nyalakan("user", alat[(i + 1) % alat.length]);
  }, [alat, nyalakan]);

  const nyalakanSenter = useCallback(async (nyala: boolean) => {
    const jalur = aliran.current?.getVideoTracks()[0];
    await jalur
      ?.applyConstraints({ advanced: [{ torch: nyala } as MediaTrackConstraintSet] })
      .catch(() => {});
    setSenter({ bisa: true, nyala });
  }, []);

  useEffect(() => {
    const kembali = () => {
      if (document.visibilityState !== "visible" || !aliran.current) return;
      const jalur = aliran.current.getVideoTracks()[0];
      if (!jalur || jalur.readyState === "ended")
        void nyalakan(terakhir.current.hadap, terakhir.current.alat);
      else void video.current?.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", kembali);
    return () => {
      document.removeEventListener("visibilitychange", kembali);
      batalkan();
      lepas();
    };
  }, [batalkan, lepas, nyalakan]);

  useEffect(() => {
    if (status !== "nyala" || !("wakeLock" in navigator)) return;
    let kunci: WakeLockSentinel | null = null;
    let batal = false;
    navigator.wakeLock
      .request("screen")
      .then((k) => {
        if (batal) void k.release();
        else kunci = k;
      })
      .catch(() => {});
    return () => {
      batal = true;
      void kunci?.release().catch(() => {});
    };
  }, [status]);

  return { video, status, depan, bisaBalik: alat.length > 1, senter, nyalakan, balik, nyalakanSenter };
}

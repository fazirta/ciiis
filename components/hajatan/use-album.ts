"use client";

import { useCallback, useEffect, useState } from "react";
import type { StripAcara } from "@/lib/acara";
import { ambilAlbum } from "@/lib/hajatan";
import { pesanGalat } from "@/lib/minta";

export function useAlbum(id: string, kunci: string | undefined, jeda: number, aktif = true) {
  const [strip, setStrip] = useState<StripAcara[]>();
  const [galat, setGalat] = useState("");
  const muat = useCallback(async () => {
    try {
      setStrip(await ambilAlbum(id, kunci));
      setGalat("");
    } catch (e) {
      setGalat(pesanGalat(e));
    }
  }, [id, kunci]);
  useEffect(() => {
    if (!aktif) return;
    const cek = () => {
      if (document.visibilityState === "visible") void muat();
    };
    const awal = setTimeout(cek);
    const t = setInterval(cek, jeda);
    document.addEventListener("visibilitychange", cek);
    return () => {
      clearTimeout(awal);
      clearInterval(t);
      document.removeEventListener("visibilitychange", cek);
    };
  }, [aktif, jeda, muat]);
  return { strip, galat, muat, setStrip };
}

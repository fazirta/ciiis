"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { useUkuran } from "@/components/use-ukuran";
import type { GambarFrame } from "@/lib/frame";
import { cn } from "@/lib/kelas";
import { isiRancangan } from "@/lib/mesin/keluaran";
import { hurufSiap, lukisStrip } from "@/lib/mesin/strip";
import { gambarFrame, type Rancangan } from "@/lib/rancangan";

const LEBAR_DEKAT = 250;

export function Pratinjau({
  rancangan,
  dekat,
  fokus,
  mencetak,
  tengahRef,
  className,
  children,
}: {
  rancangan: Rancangan;
  dekat?: boolean;
  fokus?: number;
  mencetak?: boolean;
  tengahRef?: RefObject<number>;
  className?: string;
  children?: (g: GambarFrame, skala: number) => ReactNode;
}) {
  const [wadah, ukuran] = useUkuran();
  const kanvas = useRef<HTMLCanvasElement>(null);
  const tarik = useRef<{ id: number; y: number; awal: number } | null>(null);
  const [geser, setGeser] = useState(0);
  const { frame, kustom, warna, isian, tanda, tanggal, foto, filter, kuat, adegan } = rancangan;
  const g = useMemo(
    () => gambarFrame({ frame, kustom, warna, isian, tanda, tanggal }),
    [frame, kustom, warna, isian, tanda, tanggal],
  );
  const muat = ukuran.w ? Math.min(ukuran.w / g.w, ukuran.h / g.h) : 0;
  const skala = dekat && muat ? Math.max(muat, Math.min(LEBAR_DEKAT, ukuran.w * 0.92) / g.w) : muat;
  const [lebar, tinggi] = [g.w * skala, g.h * skala];
  const lebih = Math.max(0, tinggi - ukuran.h) / 2;
  const jepit = (n: number) => Math.min(lebih, Math.max(-lebih, n));

  const slot = fokus === undefined ? undefined : g.slot.find((s) => s.foto === fokus);
  const y = jepit(slot ? (g.h / 2 - slot.y - slot.h / 2) * skala : geser);

  useEffect(() => {
    if (!skala) return;
    let batal = false;
    const lukis = async () => {
      const isi = await isiRancangan(
        {
          frame,
          kustom,
          warna,
          isian,
          tanda,
          tanggal,
          foto,
          filter,
          kuat,
          adegan,
          naskah: null,
          acara: null,
          stiker: [],
        },
        1000,
      );
      await hurufSiap(isi, isi.frame.slot.map((s) => isi.prop?.(s) ?? "").join(""));
      const el = kanvas.current;
      const ctx = el?.getContext("2d");
      if (batal || !el || !ctx) return;
      const px = skala * Math.min(2.5, devicePixelRatio || 1);
      el.width = Math.round(isi.frame.w * px);
      el.height = Math.round(isi.frame.h * px);
      ctx.imageSmoothingQuality = "high";
      lukisStrip(ctx, isi, px);
    };
    void lukis().catch(() => {});
    return () => {
      batal = true;
    };
  }, [skala, frame, kustom, warna, isian, tanda, tanggal, foto, filter, kuat, adegan]);

  useEffect(() => {
    if (tengahRef && tinggi) tengahRef.current = 0.5 - y / tinggi;
  }, [tengahRef, tinggi, y]);

  const turun = (e: PointerEvent<HTMLDivElement>) => {
    if (!lebih || slot || tarik.current) return;
    tarik.current = { id: e.pointerId, y: e.clientY, awal: y };
  };
  const gerak = (e: PointerEvent) => {
    const t = tarik.current;
    if (t && t.id === e.pointerId) setGeser(jepit(t.awal + e.clientY - t.y));
  };
  const naik = (e: PointerEvent) => {
    if (tarik.current?.id === e.pointerId) tarik.current = null;
  };

  return (
    <div
      className={cn("relative min-h-0 min-w-0", lebih > 0 && "touch-none", className)}
      onPointerDown={turun}
      onPointerMove={gerak}
      onPointerUp={naik}
      onPointerCancel={naik}
    >
      <div ref={wadah} className="absolute inset-0">
        {mencetak && skala ? (
          <span
            className="absolute -top-1 left-1/2 z-10 h-3 -translate-x-1/2 rounded-b-sm bg-tinta"
            style={{ width: lebar + 44 }}
          />
        ) : null}
        {skala ? (
          <div
            className={cn(
              "absolute top-0 left-0",
              mencetak && "keluar-mesin",
              slot && "transition-transform duration-300 ease-keluar",
            )}
            style={{
              width: lebar,
              height: tinggi,
              transform: `translate(${(ukuran.w - lebar) / 2}px, ${(ukuran.h - tinggi) / 2 + y}px)`,
            }}
          >
            <canvas
              ref={kanvas}
              role="img"
              aria-label="Pratinjau strip foto"
              className="absolute inset-0 size-full drop-shadow-[0_6px_14px_rgb(20_20_20/.22)]"
            />
            {children?.(g, skala)}
          </div>
        ) : null}
      </div>
    </div>
  );
}

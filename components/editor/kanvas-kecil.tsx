"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/kelas";

export function KanvasKecil({
  kunci,
  buat,
  className,
}: {
  kunci: string;
  buat: () => Promise<HTMLCanvasElement>;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const terbaru = useRef(buat);
  useEffect(() => {
    terbaru.current = buat;
  });
  useEffect(() => {
    let batal = false;
    terbaru
      .current()
      .then((hasil) => {
        const el = ref.current;
        if (batal || !el) return;
        el.width = hasil.width;
        el.height = hasil.height;
        el.getContext("2d")?.drawImage(hasil, 0, 0);
      })
      .catch(() => {});
    return () => {
      batal = true;
    };
  }, [kunci]);
  return <canvas ref={ref} aria-hidden className={cn("block bg-perak", className)} />;
}

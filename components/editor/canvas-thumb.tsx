"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

export function CanvasThumb({
  cacheKey,
  render,
  className,
}: {
  cacheKey: string;
  render: () => Promise<HTMLCanvasElement>;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const latest = useRef(render);
  useEffect(() => {
    latest.current = render;
  });
  useEffect(() => {
    let cancelled = false;
    latest
      .current()
      .then((result) => {
        const el = ref.current;
        if (cancelled || !el) return;
        el.width = result.width;
        el.height = result.height;
        el.getContext("2d")?.drawImage(result, 0, 0);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [cacheKey]);
  return <canvas ref={ref} aria-hidden className={cn("block bg-silver", className)} />;
}

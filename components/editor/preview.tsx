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
import { useSize } from "@/components/use-size";
import type { FrameArt } from "@/lib/frames";
import { cn } from "@/lib/cn";
import { loadDesign } from "@/lib/render/export";
import { loadStripFonts, paintStrip } from "@/lib/render/strip";
import { drawFrame, type Design } from "@/lib/design";

const ZOOMED_WIDTH = 250;

export function Preview({
  design,
  zoomed,
  focus,
  fingers = 1,
  printing,
  centerRef,
  className,
  children,
}: {
  design: Design;
  zoomed?: boolean;
  focus?: number;
  fingers?: 1 | 2;
  printing?: boolean;
  centerRef?: RefObject<number>;
  className?: string;
  children?: (art: FrameArt, scale: number) => ReactNode;
}) {
  const [container, size] = useSize();
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointers = useRef(new Map<number, number>());
  const drag = useRef<{ y: number; initial: number } | null>(null);
  const [shift, setShift] = useState(0);
  const { frame, custom, color, texts, watermark, date, photos, filter, strength, showProps } = design;
  const art = useMemo(
    () => drawFrame({ frame, custom, color, texts, watermark, date }),
    [frame, custom, color, texts, watermark, date],
  );
  const fit = size.w ? Math.min(size.w / art.w, size.h / art.h) : 0;
  const scale = zoomed && fit ? Math.max(fit, Math.min(ZOOMED_WIDTH, size.w * 0.92) / art.w) : fit;
  const [width, height] = [art.w * scale, art.h * scale];
  const overflow = Math.max(0, height - size.h) / 2;
  const clamp = (n: number) => Math.min(overflow, Math.max(-overflow, n));

  const slot = focus === undefined ? undefined : art.slots.find((s) => s.photo === focus);
  const y = clamp(slot ? (art.h / 2 - slot.y - slot.h / 2) * scale : shift);

  useEffect(() => {
    if (!scale) return;
    let cancelled = false;
    const paint = async () => {
      const content = await loadDesign(
        {
          frame,
          custom,
          color,
          texts,
          watermark,
          date,
          photos,
          filter,
          strength,
          showProps,
          theme: null,
          event: null,
          stickers: [],
          strokes: [],
        },
        1000,
      );
      await loadStripFonts(content, content.frame.slots.map((s) => content.prop?.(s) ?? "").join(""));
      const el = canvas.current;
      const ctx = el?.getContext("2d");
      if (cancelled || !el || !ctx) return;
      const px = scale * Math.min(2.5, devicePixelRatio || 1);
      el.width = Math.round(content.frame.w * px);
      el.height = Math.round(content.frame.h * px);
      ctx.imageSmoothingQuality = "high";
      paintStrip(ctx, content, px);
    };
    void paint().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [scale, frame, custom, color, texts, watermark, date, photos, filter, strength, showProps]);

  useEffect(() => {
    if (centerRef && height) centerRef.current = 0.5 - y / height;
  }, [centerRef, height, y]);

  const middle = () => {
    const held = Array.from(pointers.current.values());
    return held.reduce((sum, n) => sum + n, 0) / held.length;
  };
  const grab = () => {
    drag.current = pointers.current.size >= fingers ? { y: middle(), initial: y } : null;
  };
  const press = (e: PointerEvent<HTMLDivElement>) => {
    if (!overflow || slot) return;
    pointers.current.set(e.pointerId, e.clientY);
    grab();
  };
  const move = (e: PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, e.clientY);
    if (drag.current) setShift(clamp(drag.current.initial + middle() - drag.current.y));
  };
  const release = (e: PointerEvent) => {
    if (pointers.current.delete(e.pointerId)) grab();
  };

  return (
    <div
      className={cn("relative min-h-0 min-w-0", overflow > 0 && "touch-none", className)}
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onWheel={(e) => {
        if (overflow && !slot) setShift(clamp(y - e.deltaY));
      }}
    >
      <div ref={container} className="absolute inset-0">
        {printing && scale ? (
          <span
            className="absolute -top-1 left-1/2 z-10 h-3 -translate-x-1/2 rounded-b-sm bg-ink"
            style={{ width: width + 44 }}
          />
        ) : null}
        {scale ? (
          <div
            className={cn(
              "absolute top-0 left-0",
              printing && "eject",
              slot && "transition-transform duration-300 ease-exit",
            )}
            style={{
              width,
              height,
              transform: `translate(${(size.w - width) / 2}px, ${(size.h - height) / 2 + y}px)`,
            }}
          >
            <canvas
              ref={canvas}
              role="img"
              aria-label="Pratinjau strip foto"
              className="absolute inset-0 size-full drop-shadow-[0_6px_14px_rgb(20_20_20/.22)]"
            />
            {children?.(art, scale)}
          </div>
        ) : null}
      </div>
    </div>
  );
}

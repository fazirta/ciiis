"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import type { FrameArt, Slot } from "@/lib/frames";
import { cn } from "@/lib/cn";
import type { Crop } from "@/lib/render/strip";
import type { Photo } from "@/lib/design";

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export function moveCrop(
  photo: Pick<Photo, "w" | "h">,
  slot: Pick<Slot, "w" | "h">,
  crop: Crop,
  dx: number,
  dy: number,
): Crop {
  const scale = Math.max(slot.w / photo.w, slot.h / photo.h) * crop.s;
  const slackX = (photo.w - slot.w / scale) / 2;
  const slackY = (photo.h - slot.h / scale) / 2;
  return {
    s: crop.s,
    x: slackX > 0.5 ? clamp(crop.x - dx / scale / slackX, -1, 1) : 0,
    y: slackY > 0.5 ? clamp(crop.y - dy / scale / slackY, -1, 1) : 0,
  };
}

export function PhotoLayer({
  art,
  scale,
  photos,
  selected,
  onSelect,
  onChange,
}: {
  art: FrameArt;
  scale: number;
  photos: readonly Photo[];
  selected: number;
  onSelect: (i: number) => void;
  onChange: (i: number, crop: Crop) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const initial = useRef<{ crop: Crop; x: number; y: number; gap: number } | null>(null);
  const held = useRef<Slot | null>(null);
  const wheel = useRef<(e: WheelEvent) => void>(() => {});

  const grab = (i: number) => {
    const points = Array.from(pointers.current.values());
    initial.current = {
      crop: photos[i].crop,
      x: points.reduce((a, b) => a + b.x, 0) / points.length,
      y: points.reduce((a, b) => a + b.y, 0) / points.length,
      gap: points[1] ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) || 1 : 1,
    };
  };
  const press = (e: PointerEvent, slot: Slot | null) => {
    e.stopPropagation();
    const s = pointers.current.size ? held.current : slot;
    if (!s || !photos[s.photo]) return;
    held.current = s;
    if (s.photo !== selected) onSelect(s.photo);
    container.current?.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    grab(s.photo);
  };
  const move = (e: PointerEvent) => {
    const start = initial.current;
    const s = held.current;
    if (!start || !s || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const points = Array.from(pointers.current.values());
    const x = points.reduce((a, b) => a + b.x, 0) / points.length;
    const y = points.reduce((a, b) => a + b.y, 0) / points.length;
    const zoom = points[1] ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) / start.gap : 1;
    const base = { ...start.crop, s: clamp(start.crop.s * zoom, 1, 3) };
    onChange(s.photo, moveCrop(photos[s.photo], s, base, (x - start.x) / scale, (y - start.y) / scale));
  };
  const release = (e: PointerEvent) => {
    if (!pointers.current.delete(e.pointerId)) return;
    if (pointers.current.size && held.current) grab(held.current.photo);
    else initial.current = null;
  };

  useEffect(() => {
    wheel.current = (e) => {
      const photo = photos[selected];
      if (!photo) return;
      e.preventDefault();
      onChange(selected, { ...photo.crop, s: clamp(photo.crop.s * (1 - e.deltaY / 600), 1, 3) });
    };
  });
  useEffect(() => {
    const el = container.current;
    const f = (e: WheelEvent) => wheel.current(e);
    el?.addEventListener("wheel", f, { passive: false });
    return () => el?.removeEventListener("wheel", f);
  }, []);

  return (
    <div
      ref={container}
      onPointerDown={(e) => press(e, null)}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      className="absolute inset-0"
    >
      <span className="absolute -inset-[100vmax] touch-none" />
      {art.slots.map((s, n) => (
        <button
          key={n}
          type="button"
          aria-label={`Pilih foto ${s.photo + 1}`}
          aria-pressed={s.photo === selected}
          onPointerDown={(e) => press(e, s)}
          onClick={() => photos[s.photo] && onSelect(s.photo)}
          className={cn(
            "absolute cursor-grab touch-none active:cursor-grabbing",
            s.photo === selected && "outline-3 outline-offset-2 outline-yellow",
          )}
          style={{
            left: s.x * scale,
            top: s.y * scale,
            width: s.w * scale,
            height: s.h * scale,
            borderRadius: s.shape ? "50%" : (s.r ?? 0) * scale,
            transform: s.tilt ? `rotate(${s.tilt}deg)` : undefined,
          }}
        />
      ))}
    </div>
  );
}

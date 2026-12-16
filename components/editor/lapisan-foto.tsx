"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import type { GambarFrame, Slot } from "@/lib/frame";
import { cn } from "@/lib/kelas";
import type { Geser } from "@/lib/mesin/strip";
import type { Foto } from "@/lib/rancangan";

const jepit = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export function geserFoto(
  f: Pick<Foto, "w" | "h">,
  s: Pick<Slot, "w" | "h">,
  g: Geser,
  dx: number,
  dy: number,
): Geser {
  const skala = Math.max(s.w / f.w, s.h / f.h) * g.s;
  const sisaX = (f.w - s.w / skala) / 2;
  const sisaY = (f.h - s.h / skala) / 2;
  return {
    s: g.s,
    x: sisaX > 0.5 ? jepit(g.x - dx / skala / sisaX, -1, 1) : 0,
    y: sisaY > 0.5 ? jepit(g.y - dy / skala / sisaY, -1, 1) : 0,
  };
}

export function LapisanFoto({
  g,
  skala,
  foto,
  pilih,
  setPilih,
  ubah,
}: {
  g: GambarFrame;
  skala: number;
  foto: readonly Foto[];
  pilih: number;
  setPilih: (i: number) => void;
  ubah: (i: number, geser: Geser) => void;
}) {
  const wadah = useRef<HTMLDivElement>(null);
  const jari = useRef(new Map<number, { x: number; y: number }>());
  const awal = useRef<{ geser: Geser; x: number; y: number; jarak: number } | null>(null);
  const dipegang = useRef<Slot | null>(null);
  const roda = useRef<(e: WheelEvent) => void>(() => {});

  const pegang = (i: number) => {
    const t = Array.from(jari.current.values());
    awal.current = {
      geser: foto[i].geser,
      x: t.reduce((a, b) => a + b.x, 0) / t.length,
      y: t.reduce((a, b) => a + b.y, 0) / t.length,
      jarak: t[1] ? Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y) || 1 : 1,
    };
  };
  const turun = (e: PointerEvent, slot: Slot | null) => {
    e.stopPropagation();
    const s = jari.current.size ? dipegang.current : slot;
    if (!s || !foto[s.foto]) return;
    dipegang.current = s;
    if (s.foto !== pilih) setPilih(s.foto);
    wadah.current?.setPointerCapture(e.pointerId);
    jari.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    pegang(s.foto);
  };
  const gerak = (e: PointerEvent) => {
    const a = awal.current;
    const s = dipegang.current;
    if (!a || !s || !jari.current.has(e.pointerId)) return;
    jari.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const t = Array.from(jari.current.values());
    const x = t.reduce((j, b) => j + b.x, 0) / t.length;
    const y = t.reduce((j, b) => j + b.y, 0) / t.length;
    const besar = t[1] ? Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y) / a.jarak : 1;
    const dasar = { ...a.geser, s: jepit(a.geser.s * besar, 1, 3) };
    ubah(s.foto, geserFoto(foto[s.foto], s, dasar, (x - a.x) / skala, (y - a.y) / skala));
  };
  const naik = (e: PointerEvent) => {
    if (!jari.current.delete(e.pointerId)) return;
    if (jari.current.size && dipegang.current) pegang(dipegang.current.foto);
    else awal.current = null;
  };

  useEffect(() => {
    roda.current = (e) => {
      const f = foto[pilih];
      if (!f) return;
      e.preventDefault();
      ubah(pilih, { ...f.geser, s: jepit(f.geser.s * (1 - e.deltaY / 600), 1, 3) });
    };
  });
  useEffect(() => {
    const el = wadah.current;
    const f = (e: WheelEvent) => roda.current(e);
    el?.addEventListener("wheel", f, { passive: false });
    return () => el?.removeEventListener("wheel", f);
  }, []);

  return (
    <div
      ref={wadah}
      onPointerDown={(e) => turun(e, null)}
      onPointerMove={gerak}
      onPointerUp={naik}
      onPointerCancel={naik}
      className="absolute inset-0"
    >
      <span className="absolute -inset-[100vmax] touch-none" />
      {g.slot.map((s, n) => (
        <button
          key={n}
          type="button"
          aria-label={`Pilih foto ${s.foto + 1}`}
          aria-pressed={s.foto === pilih}
          onPointerDown={(e) => turun(e, s)}
          onClick={() => foto[s.foto] && setPilih(s.foto)}
          className={cn(
            "absolute cursor-grab touch-none active:cursor-grabbing",
            s.foto === pilih && "outline-3 outline-offset-2 outline-kuning",
          )}
          style={{
            left: s.x * skala,
            top: s.y * skala,
            width: s.w * skala,
            height: s.h * skala,
            borderRadius: (s.r ?? 0) * skala,
          }}
        />
      ))}
    </div>
  );
}

"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { GambarFrame } from "@/lib/frame";
import { gambarStiker, type Stiker } from "@/lib/seni/stiker";

type Titik = { x: number; y: number };
type Awal = { s: Stiker; titik: Titik; jarak: number; sudut: number; pegangan: boolean };
const jarak = (a: Titik, b: Titik) => Math.hypot(a.x - b.x, a.y - b.y) || 1;
const sudut = (a: Titik, b: Titik) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
const jepit = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export function LapisanStiker({
  g,
  skala,
  stiker,
  pilih,
  setPilih,
  ubah,
  hapus,
  aktif,
}: {
  g: GambarFrame;
  skala: number;
  stiker: readonly Stiker[];
  pilih: string | null;
  setPilih: (id: string | null) => void;
  ubah: (id: string, p: Partial<Stiker>) => void;
  hapus: (id: string) => void;
  aktif: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const jari = useRef(new Map<number, Titik>());
  const awal = useRef<Awal | null>(null);
  const [ukur, setUkur] = useState<Record<string, { x: number; y: number; w: number; h: number }>>({});

  const keUnit = (e: PointerEvent): Titik => {
    const r = svg.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / skala, y: (e.clientY - r.top) / skala };
  };
  const mulai = (s: Stiker, pegangan = false) => {
    const t = Array.from(jari.current.values());
    awal.current = {
      s,
      titik: t[0],
      pegangan,
      jarak: pegangan ? jarak(s, t[0]) : t[1] ? jarak(t[0], t[1]) : 1,
      sudut: pegangan ? sudut(s, t[0]) : t[1] ? sudut(t[0], t[1]) : 0,
    };
  };
  const turun = (e: PointerEvent, s: Stiker | null, pegangan = false) => {
    if (!aktif) return;
    const dipegang = jari.current.size ? stiker.find((x) => x.id === awal.current?.s.id) : null;
    const sasaran = dipegang ?? s;
    if (!sasaran) return setPilih(null);
    e.stopPropagation();
    svg.current?.setPointerCapture(e.pointerId);
    jari.current.set(e.pointerId, keUnit(e));
    setPilih(sasaran.id);
    mulai(sasaran, pegangan && !dipegang);
  };
  const gerak = (e: PointerEvent) => {
    if (!jari.current.has(e.pointerId)) return;
    jari.current.set(e.pointerId, keUnit(e));
    const a = awal.current;
    if (!a) return;
    const t = Array.from(jari.current.values());
    if (a.pegangan) {
      ubah(a.s.id, {
        s: jepit((a.s.s * jarak(a.s, t[0])) / a.jarak, 0.25, 6),
        r: Math.round(a.s.r + sudut(a.s, t[0]) - a.sudut),
      });
    } else if (t[1]) {
      ubah(a.s.id, {
        s: jepit((a.s.s * jarak(t[0], t[1])) / a.jarak, 0.25, 6),
        r: Math.round(a.s.r + sudut(t[0], t[1]) - a.sudut),
      });
    } else {
      ubah(a.s.id, {
        x: jepit(a.s.x + t[0].x - a.titik.x, 0, g.w),
        y: jepit(a.s.y + t[0].y - a.titik.y, 0, g.h),
      });
    }
  };
  const naik = (e: PointerEvent) => {
    jari.current.delete(e.pointerId);
    const s = stiker.find((x) => x.id === awal.current?.s.id);
    if (jari.current.size && s) mulai(s);
    else awal.current = null;
  };
  const tombol = (e: KeyboardEvent, s: Stiker) => {
    const langkah = e.shiftKey ? 12 : 3;
    const aksi: Record<string, () => void> = {
      ArrowLeft: () => ubah(s.id, { x: jepit(s.x - langkah, 0, g.w) }),
      ArrowRight: () => ubah(s.id, { x: jepit(s.x + langkah, 0, g.w) }),
      ArrowUp: () => ubah(s.id, { y: jepit(s.y - langkah, 0, g.h) }),
      ArrowDown: () => ubah(s.id, { y: jepit(s.y + langkah, 0, g.h) }),
      "+": () => ubah(s.id, { s: jepit(s.s * 1.1, 0.25, 6) }),
      "=": () => ubah(s.id, { s: jepit(s.s * 1.1, 0.25, 6) }),
      "-": () => ubah(s.id, { s: jepit(s.s / 1.1, 0.25, 6) }),
      "[": () => ubah(s.id, { r: s.r - 5 }),
      "]": () => ubah(s.id, { r: s.r + 5 }),
      Delete: () => hapus(s.id),
      Backspace: () => hapus(s.id),
      Enter: () => setPilih(s.id),
    };
    if (!aksi[e.key]) return;
    e.preventDefault();
    aksi[e.key]();
  };
  const catat = (id: string, el: SVGGElement | null) => {
    if (!el) return;
    const b = el.getBBox();
    const u = ukur[id];
    if (!u || Math.abs(u.w - b.width) > 0.5 || Math.abs(u.h - b.height) > 0.5)
      setUkur((x) => ({ ...x, [id]: { x: b.x, y: b.y, w: b.width, h: b.height } }));
  };

  const terpilih = aktif ? stiker.find((s) => s.id === pilih) : undefined;
  const u = terpilih && ukur[terpilih.id];
  const p = 13 / skala;

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${g.w} ${g.h}`}
      className={
        aktif
          ? "absolute inset-0 size-full touch-none overflow-visible"
          : "pointer-events-none absolute inset-0 size-full"
      }
      onPointerDown={(e) => turun(e, null)}
      onPointerMove={gerak}
      onPointerUp={naik}
      onPointerCancel={naik}
    >
      {aktif ? <rect x={-3 * g.w} y={-3 * g.h} width={7 * g.w} height={7 * g.h} fill="transparent" /> : null}
      <svg width={g.w} height={g.h}>
        {stiker.map((s) => (
          <g
            key={s.id}
            tabIndex={aktif ? 0 : -1}
            role="button"
            aria-label={s.teks ? `Teks ${s.teks}` : `Stiker ${s.jenis}`}
            transform={`translate(${s.x} ${s.y}) rotate(${s.r}) scale(${s.balik ? -s.s : s.s} ${s.s})`}
            onPointerDown={(e) => turun(e, s)}
            onKeyDown={(e) => tombol(e, s)}
            className="cursor-grab outline-none active:cursor-grabbing"
          >
            <g ref={(el) => catat(s.id, el)} dangerouslySetInnerHTML={{ __html: gambarStiker(s) }} />
            <rect
              x={(ukur[s.id]?.x ?? -20) - 3}
              y={(ukur[s.id]?.y ?? -20) - 3}
              width={(ukur[s.id]?.w ?? 40) + 6}
              height={(ukur[s.id]?.h ?? 40) + 6}
              fill="transparent"
            />
          </g>
        ))}
      </svg>
      {terpilih && u ? (
        <g transform={`translate(${terpilih.x} ${terpilih.y}) rotate(${terpilih.r})`}>
          <rect
            x={(terpilih.balik ? -(u.x + u.w) : u.x) * terpilih.s - 4}
            y={u.y * terpilih.s - 4}
            width={u.w * terpilih.s + 8}
            height={u.h * terpilih.s + 8}
            fill="none"
            stroke="#141414"
            strokeWidth={1.6 / skala}
            strokeDasharray={`${5 / skala} ${4 / skala}`}
            pointerEvents="none"
          />
          <g
            role="button"
            aria-label="Hapus stiker"
            tabIndex={0}
            transform={`translate(${(terpilih.balik ? -(u.x + u.w) : u.x) * terpilih.s - 4} ${u.y * terpilih.s - 4})`}
            onPointerDown={(e) => {
              e.stopPropagation();
              hapus(terpilih.id);
            }}
            onKeyDown={(e) => e.key === "Enter" && hapus(terpilih.id)}
            className="cursor-pointer"
          >
            <circle r={p * 1.6} fill="transparent" />
            <circle r={p} fill="#DB1514" stroke="#fff" strokeWidth={2 / skala} />
            <path
              d={`M${-p * 0.36} ${-p * 0.36}L${p * 0.36} ${p * 0.36}M${p * 0.36} ${-p * 0.36}L${-p * 0.36} ${p * 0.36}`}
              stroke="#fff"
              strokeWidth={2.4 / skala}
              strokeLinecap="round"
            />
          </g>
          <g
            transform={`translate(${((terpilih.balik ? -(u.x + u.w) : u.x) + u.w) * terpilih.s + 4} ${(u.y + u.h) * terpilih.s + 4})`}
            onPointerDown={(e) => turun(e, terpilih, true)}
            className="cursor-nwse-resize"
          >
            <circle r={p * 1.6} fill="transparent" />
            <circle r={p} fill="#141414" stroke="#fff" strokeWidth={2 / skala} />
            <path
              d={`M${-p * 0.4} ${p * 0.08}V${-p * 0.4}H${p * 0.08}M${p * 0.4} ${-p * 0.08}V${p * 0.4}H${-p * 0.08}M${-p * 0.4} ${-p * 0.4}L${p * 0.4} ${p * 0.4}`}
              fill="none"
              stroke="#fff"
              strokeWidth={2 / skala}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      ) : null}
    </svg>
  );
}

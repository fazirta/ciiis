"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { FrameArt } from "@/lib/frames";
import { drawSticker, type Sticker } from "@/lib/art/stickers";

type Point = { x: number; y: number };
type GestureStart = { s: Sticker; point: Point; gap: number; angle: number; byHandle: boolean };
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) || 1;
const angle = (a: Point, b: Point) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export function StickerLayer({
  art,
  scale,
  stickers,
  selected,
  onSelect,
  onChange,
  onRemove,
  active,
}: {
  art: FrameArt;
  scale: number;
  stickers: readonly Sticker[];
  selected: string | null;
  onSelect: (id: string | null) => void;
  onChange: (id: string, p: Partial<Sticker>) => void;
  onRemove: (id: string) => void;
  active: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const initial = useRef<GestureStart | null>(null);
  const [boxes, setBoxes] = useState<Record<string, { x: number; y: number; w: number; h: number }>>({});

  const toUnits = (e: PointerEvent): Point => {
    const r = svg.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
  };
  const start = (s: Sticker, byHandle = false) => {
    const points = Array.from(pointers.current.values());
    initial.current = {
      s,
      point: points[0],
      byHandle,
      gap: byHandle ? gap(s, points[0]) : points[1] ? gap(points[0], points[1]) : 1,
      angle: byHandle ? angle(s, points[0]) : points[1] ? angle(points[0], points[1]) : 0,
    };
  };
  const press = (e: PointerEvent, s: Sticker | null, byHandle = false) => {
    if (!active) return;
    const held = pointers.current.size ? stickers.find((x) => x.id === initial.current?.s.id) : null;
    const target = held ?? s;
    if (!target) return onSelect(null);
    e.stopPropagation();
    svg.current?.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, toUnits(e));
    onSelect(target.id);
    start(target, byHandle && !held);
  };
  const move = (e: PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, toUnits(e));
    const a = initial.current;
    if (!a) return;
    const points = Array.from(pointers.current.values());
    if (a.byHandle) {
      onChange(a.s.id, {
        s: clamp((a.s.s * gap(a.s, points[0])) / a.gap, 0.25, 6),
        r: Math.round(a.s.r + angle(a.s, points[0]) - a.angle),
      });
    } else if (points[1]) {
      onChange(a.s.id, {
        s: clamp((a.s.s * gap(points[0], points[1])) / a.gap, 0.25, 6),
        r: Math.round(a.s.r + angle(points[0], points[1]) - a.angle),
      });
    } else {
      onChange(a.s.id, {
        x: clamp(a.s.x + points[0].x - a.point.x, 0, art.w),
        y: clamp(a.s.y + points[0].y - a.point.y, 0, art.h),
      });
    }
  };
  const release = (e: PointerEvent) => {
    pointers.current.delete(e.pointerId);
    const s = stickers.find((x) => x.id === initial.current?.s.id);
    if (pointers.current.size && s) start(s);
    else initial.current = null;
  };
  const onKey = (e: KeyboardEvent, s: Sticker) => {
    const step = e.shiftKey ? 12 : 3;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => onChange(s.id, { x: clamp(s.x - step, 0, art.w) }),
      ArrowRight: () => onChange(s.id, { x: clamp(s.x + step, 0, art.w) }),
      ArrowUp: () => onChange(s.id, { y: clamp(s.y - step, 0, art.h) }),
      ArrowDown: () => onChange(s.id, { y: clamp(s.y + step, 0, art.h) }),
      "+": () => onChange(s.id, { s: clamp(s.s * 1.1, 0.25, 6) }),
      "=": () => onChange(s.id, { s: clamp(s.s * 1.1, 0.25, 6) }),
      "-": () => onChange(s.id, { s: clamp(s.s / 1.1, 0.25, 6) }),
      "[": () => onChange(s.id, { r: s.r - 5 }),
      "]": () => onChange(s.id, { r: s.r + 5 }),
      Delete: () => onRemove(s.id),
      Backspace: () => onRemove(s.id),
      Enter: () => onSelect(s.id),
    };
    if (!actions[e.key]) return;
    e.preventDefault();
    actions[e.key]();
  };
  const register = (id: string, el: SVGGElement | null) => {
    if (!el) return;
    const b = el.getBBox();
    const box = boxes[id];
    if (!box || Math.abs(box.w - b.width) > 0.5 || Math.abs(box.h - b.height) > 0.5)
      setBoxes((x) => ({ ...x, [id]: { x: b.x, y: b.y, w: b.width, h: b.height } }));
  };

  const selectedSticker = active ? stickers.find((s) => s.id === selected) : undefined;
  const u = selectedSticker && boxes[selectedSticker.id];
  const p = 13 / scale;

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${art.w} ${art.h}`}
      className={
        active
          ? "absolute inset-0 size-full touch-none overflow-visible"
          : "pointer-events-none absolute inset-0 size-full"
      }
      onPointerDown={(e) => press(e, null)}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
    >
      {active ? (
        <rect x={-3 * art.w} y={-3 * art.h} width={7 * art.w} height={7 * art.h} fill="transparent" />
      ) : null}
      <svg width={art.w} height={art.h}>
        {stickers.map((s) => (
          <g
            key={s.id}
            tabIndex={active ? 0 : -1}
            role="button"
            aria-label={s.text ? `Teks ${s.text}` : `Stiker ${s.kind}`}
            transform={`translate(${s.x} ${s.y}) rotate(${s.r}) scale(${s.flip ? -s.s : s.s} ${s.s})`}
            onPointerDown={(e) => press(e, s)}
            onKeyDown={(e) => onKey(e, s)}
            className="cursor-grab outline-none active:cursor-grabbing"
          >
            <g ref={(el) => register(s.id, el)} dangerouslySetInnerHTML={{ __html: drawSticker(s) }} />
            <rect
              x={(boxes[s.id]?.x ?? -20) - 3}
              y={(boxes[s.id]?.y ?? -20) - 3}
              width={(boxes[s.id]?.w ?? 40) + 6}
              height={(boxes[s.id]?.h ?? 40) + 6}
              fill="transparent"
            />
          </g>
        ))}
      </svg>
      {selectedSticker && u ? (
        <g transform={`translate(${selectedSticker.x} ${selectedSticker.y}) rotate(${selectedSticker.r})`}>
          <rect
            x={(selectedSticker.flip ? -(u.x + u.w) : u.x) * selectedSticker.s - 4}
            y={u.y * selectedSticker.s - 4}
            width={u.w * selectedSticker.s + 8}
            height={u.h * selectedSticker.s + 8}
            fill="none"
            stroke="#141414"
            strokeWidth={1.6 / scale}
            strokeDasharray={`${5 / scale} ${4 / scale}`}
            pointerEvents="none"
          />
          <g
            role="button"
            aria-label="Hapus stiker"
            tabIndex={0}
            transform={`translate(${(selectedSticker.flip ? -(u.x + u.w) : u.x) * selectedSticker.s - 4} ${u.y * selectedSticker.s - 4})`}
            onPointerDown={(e) => {
              e.stopPropagation();
              onRemove(selectedSticker.id);
            }}
            onKeyDown={(e) => e.key === "Enter" && onRemove(selectedSticker.id)}
            className="cursor-pointer"
          >
            <circle r={p * 1.6} fill="transparent" />
            <circle r={p} fill="#DB1514" stroke="#fff" strokeWidth={2 / scale} />
            <path
              d={`M${-p * 0.36} ${-p * 0.36}L${p * 0.36} ${p * 0.36}M${p * 0.36} ${-p * 0.36}L${-p * 0.36} ${p * 0.36}`}
              stroke="#fff"
              strokeWidth={2.4 / scale}
              strokeLinecap="round"
            />
          </g>
          <g
            transform={`translate(${((selectedSticker.flip ? -(u.x + u.w) : u.x) + u.w) * selectedSticker.s + 4} ${(u.y + u.h) * selectedSticker.s + 4})`}
            onPointerDown={(e) => press(e, selectedSticker, true)}
            className="cursor-nwse-resize"
          >
            <circle r={p * 1.6} fill="transparent" />
            <circle r={p} fill="#141414" stroke="#fff" strokeWidth={2 / scale} />
            <path
              d={`M${-p * 0.4} ${p * 0.08}V${-p * 0.4}H${p * 0.08}M${p * 0.4} ${-p * 0.08}V${p * 0.4}H${-p * 0.08}M${-p * 0.4} ${-p * 0.4}L${p * 0.4} ${p * 0.4}`}
              fill="none"
              stroke="#fff"
              strokeWidth={2 / scale}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      ) : null}
    </svg>
  );
}

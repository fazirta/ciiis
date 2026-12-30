"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";
import type { FrameArt } from "@/lib/frames";
import { drawStroke, touchesStroke, type Stroke } from "@/lib/art/doodle";

export type Brush = Pick<Stroke, "pen" | "color" | "size"> | "eraser";

const MIN_STEP = 1.5;
const ERASER_REACH = 12;

export function DoodleLayer({
  art,
  scale,
  strokes,
  brush,
  active,
  onAdd,
  onErase,
}: {
  art: FrameArt;
  scale: number;
  strokes: readonly Stroke[];
  brush: Brush;
  active: boolean;
  onAdd: (stroke: Stroke) => void;
  onErase: (strokes: readonly Stroke[]) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const pointers = useRef(new Set<number>());
  const drawing = useRef<{ pointer: number; stroke?: Stroke } | null>(null);
  const [draft, setDraft] = useState<Stroke>();
  const finished = useMemo(() => strokes.map(drawStroke).join(""), [strokes]);

  const toUnits = (e: { clientX: number; clientY: number }) => {
    const box = svg.current!.getBoundingClientRect();
    return [(e.clientX - box.left) / scale, (e.clientY - box.top) / scale] as const;
  };
  const erase = (e: PointerEvent) => {
    const [x, y] = toUnits(e);
    const kept = strokes.filter((stroke) => !touchesStroke(stroke, x, y, ERASER_REACH / scale));
    if (kept.length < strokes.length) onErase(kept);
  };

  const press = (e: PointerEvent) => {
    if (e.button > 0) return;
    pointers.current.add(e.pointerId);
    if (pointers.current.size > 1) {
      drawing.current = null;
      setDraft(undefined);
      return;
    }
    svg.current?.setPointerCapture(e.pointerId);
    drawing.current = { pointer: e.pointerId };
    if (brush === "eraser") return erase(e);
    drawing.current.stroke = { id: crypto.randomUUID(), ...brush, points: [...toUnits(e)] };
    setDraft(drawing.current.stroke);
  };
  const move = (e: PointerEvent) => {
    const line = drawing.current;
    if (line?.pointer !== e.pointerId) return;
    if (!line.stroke) return erase(e);
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [];
    const points = [...line.stroke.points];
    for (const [x, y] of (events.length ? events : [e.nativeEvent]).map(toUnits))
      if (Math.hypot(x - points[points.length - 2], y - points[points.length - 1]) * scale >= MIN_STEP)
        points.push(x, y);
    line.stroke = { ...line.stroke, points };
    setDraft(line.stroke);
  };
  const release = (e: PointerEvent) => {
    pointers.current.delete(e.pointerId);
    const line = drawing.current;
    if (line?.pointer !== e.pointerId) return;
    drawing.current = null;
    setDraft(undefined);
    if (line.stroke && e.type === "pointerup") onAdd(line.stroke);
  };

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${art.w} ${art.h}`}
      aria-hidden={!active}
      aria-label={active ? "Area coretan" : undefined}
      role={active ? "img" : undefined}
      className={
        active
          ? "absolute inset-0 size-full cursor-crosshair touch-none overflow-visible"
          : "pointer-events-none absolute inset-0 size-full"
      }
      onPointerDown={active ? press : undefined}
      onPointerMove={active ? move : undefined}
      onPointerUp={active ? release : undefined}
      onPointerCancel={active ? release : undefined}
    >
      {active ? (
        <rect x={-3 * art.w} y={-3 * art.h} width={7 * art.w} height={7 * art.h} fill="transparent" />
      ) : null}
      <svg width={art.w} height={art.h} pointerEvents="none">
        <g dangerouslySetInnerHTML={{ __html: finished }} />
        {draft ? <g dangerouslySetInnerHTML={{ __html: drawStroke(draft) }} /> : null}
      </svg>
    </svg>
  );
}

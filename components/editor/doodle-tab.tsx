"use client";

import { Eraser, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PENS, PEN_SIZES, drawStroke, type Pen, type PenSizeId } from "@/lib/art/doodle";
import { TEXT_COLORS } from "@/lib/art/stickers";
import { useSession } from "@/lib/session";

export type BrushSettings = { pen: Pen; color: string; size: PenSizeId; erasing: boolean };
export const INITIAL_BRUSH: BrushSettings = {
  pen: "marker",
  color: TEXT_COLORS[2],
  size: "medium",
  erasing: false,
};

const SQUIGGLE = [4, 15, 10, 6, 17, 6, 22, 14, 29, 14, 36, 5];
const PILL =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-2.5 text-[15px] font-bold text-charcoal aria-pressed:bg-ink aria-pressed:text-white md:px-3.5";

export function DoodleTab({
  brush,
  onChange,
}: {
  brush: BrushSettings;
  onChange: (patch: Partial<BrushSettings>) => void;
}) {
  const strokes = useSession((s) => s.design.strokes);
  const update = useSession((s) => s.update);
  return (
    <div className="grid gap-3 md:gap-5">
      <div className="flex items-center justify-between gap-1 md:justify-start">
        {PENS.map((pen) => {
          const active = !brush.erasing && brush.pen === pen.id;
          return (
            <button
              key={pen.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ pen: pen.id, erasing: false })}
              className={PILL}
            >
              <svg
                viewBox="0 0 40 20"
                className="h-4 w-8"
                dangerouslySetInnerHTML={{
                  __html: drawStroke({
                    id: pen.id,
                    pen: pen.id,
                    color: active ? "#FFC414" : "#DB1514",
                    size: 3.4,
                    points: SQUIGGLE,
                  }),
                }}
              />
              {pen.name}
            </button>
          );
        })}
        <button
          type="button"
          aria-pressed={brush.erasing}
          onClick={() => onChange({ erasing: true })}
          className={PILL}
        >
          <Eraser className="size-5.5" />
          <span className="sr-only">Penghapus</span>
        </button>
      </div>
      <div className="flex items-center gap-2.5">
        {TEXT_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`Warna ${color}`}
            aria-pressed={!brush.erasing && brush.color === color}
            onClick={() => onChange({ color, erasing: false })}
            className="size-8 rounded-full border-2 border-white outline-2 outline-silver aria-pressed:outline-[3px] aria-pressed:outline-ink"
            style={{ background: color }}
          />
        ))}
      </div>
      <div className="flex items-center gap-1.5">
        {PEN_SIZES.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-label={`Ukuran ${option.name}`}
            aria-pressed={brush.size === option.id}
            onClick={() => onChange({ size: option.id })}
            className="grid size-11 place-items-center rounded-full aria-pressed:bg-gray aria-pressed:outline-2 aria-pressed:outline-ink"
          >
            <span
              className="rounded-full bg-ink"
              style={{ width: option.size * 2.6 + 2, height: option.size * 2.6 + 2 }}
            />
          </button>
        ))}
        {strokes.length ? (
          <Button variant="muted" size="small" className="ml-auto" onClick={() => update({ strokes: [] })}>
            <Trash2 />
            Hapus semua
          </Button>
        ) : (
          <p className="ml-2 text-sm leading-snug text-charcoal">
            Coret langsung di strip.
            <span className="hidden pointer-coarse:inline"> Geser strip pakai dua jari.</span>
          </p>
        )}
      </div>
    </div>
  );
}

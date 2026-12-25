"use client";

import { FlipHorizontal2, Trash2, Type } from "lucide-react";
import { useState, type RefObject } from "react";
import { Drawing } from "@/components/drawing";
import { Button } from "@/components/ui/button";
import { drawFrame } from "@/lib/design";
import {
  STICKERS,
  STICKER_FONTS,
  GROUPS,
  TEXT_COLORS,
  type StickerGroup,
  type Sticker,
} from "@/lib/art/stickers";
import { useSession } from "@/lib/session";

const TEXT_BACKGROUNDS = [
  { id: "outline", name: "Tepi" },
  { id: "ribbon", name: "Pita" },
  { id: "plain", name: "Polos" },
] as const;

export function StickerTab({
  selected,
  onSelect,
  center,
}: {
  selected: string | null;
  onSelect: (id: string | null) => void;
  center: RefObject<number>;
}) {
  const design = useSession((s) => s.design);
  const update = useSession((s) => s.update);
  const [group, setGroup] = useState<StickerGroup>("wear");
  const selectedSticker = design.stickers.find((s) => s.id === selected);

  const add = (s: Pick<Sticker, "kind"> & Partial<Sticker>) => {
    const art = drawFrame(design);
    const n = design.stickers.length;
    const added: Sticker = {
      id: crypto.randomUUID(),
      x: art.w * (0.5 + ((n % 3) - 1) * 0.16),
      y: art.h * center.current + (((n * 2) % 5) - 2) * 16,
      s: art.w > 200 ? 1.25 : 0.8,
      r: [-6, 5, -3, 8][n % 4],
      ...s,
    };
    update({ stickers: [...design.stickers, added] });
    onSelect(added.id);
  };
  const patch = (p: Partial<Sticker>, key?: string) =>
    update({ stickers: design.stickers.map((s) => (s.id === selected ? { ...s, ...p } : s)) }, key);

  return (
    <div className="grid gap-3 md:gap-5">
      {selectedSticker?.text !== undefined ? (
        <div className="grid gap-3">
          <textarea
            aria-label="Isi teks"
            value={selectedSticker.text}
            rows={1}
            maxLength={80}
            onFocus={(e) => e.target.select()}
            onChange={(e) => patch({ text: e.target.value }, `sticker-text-${selectedSticker.id}`)}
            className="field-sizing-content min-h-12 w-full resize-none rounded-md border-2 border-silver px-4 py-2.5 text-base font-semibold focus:border-ink focus-visible:shadow-none focus-visible:outline-none"
          />
          <div className="-mx-4 flex [scrollbar-width:none] gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {STICKER_FONTS.map((font) => (
              <button
                key={font.id}
                type="button"
                aria-pressed={(selectedSticker.font ?? "Gabarito") === font.id}
                onClick={() => patch({ font: font.id })}
                className="h-10 shrink-0 rounded-full bg-gray px-3.5 text-[15px] aria-pressed:bg-ink aria-pressed:text-white"
                style={{
                  fontFamily: `var(--font-${font.id.toLowerCase()})`,
                  fontWeight: font.weight,
                }}
              >
                {font.name}
              </button>
            ))}
            {TEXT_BACKGROUNDS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={(selectedSticker.background ?? "outline") === option.id}
                onClick={() => patch({ background: option.id })}
                className="h-10 shrink-0 rounded-full border-2 border-silver px-3.5 text-[15px] font-bold aria-pressed:border-ink"
              >
                {option.name}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2.5">
            {TEXT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Warna ${color}`}
                aria-pressed={(selectedSticker.color ?? "#FFFFFF") === color}
                onClick={() => patch({ color })}
                className="size-7 rounded-full border-2 border-white outline-2 outline-silver aria-pressed:outline-[3px] aria-pressed:outline-ink"
                style={{ background: color }}
              />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="-mx-4 flex [scrollbar-width:none] items-center gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            <Button
              size="small"
              onClick={() => add({ kind: "text", text: "tulis apa aja", font: "Gabarito", color: "#FFFFFF" })}
            >
              <Type />
              Teks
            </Button>
            {GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={g.id === group}
                onClick={() => setGroup(g.id)}
                className="h-10 shrink-0 rounded-full px-3.5 text-[15px] font-bold text-charcoal aria-pressed:bg-gray aria-pressed:text-ink"
              >
                {g.name}
              </button>
            ))}
          </div>
          <div className="-mx-4 flex [scrollbar-width:none] gap-1 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:gap-2 md:overflow-visible md:px-0">
            {STICKERS.filter((s) => s.group === group).map((s) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Tambah stiker ${s.name}`}
                onClick={() => add({ kind: s.id })}
                className="grid h-20 w-22 shrink-0 place-items-center rounded-md transition-[background-color,scale] hover:bg-gray active:scale-92 md:h-24 md:w-full"
              >
                <StickerArt content={s.art} />
              </button>
            ))}
          </div>
        </>
      )}
      <div className="flex min-h-10 items-center gap-2">
        {selectedSticker ? (
          <>
            {selectedSticker.text !== undefined ? (
              <Button size="small" onClick={() => onSelect(null)}>
                Selesai
              </Button>
            ) : null}
            <Button variant="muted" size="small" onClick={() => patch({ flip: !selectedSticker.flip })}>
              <FlipHorizontal2 />
              Mirror
            </Button>
            <Button
              variant="muted"
              size="small"
              onClick={() => {
                update({ stickers: design.stickers.filter((s) => s.id !== selected) });
                onSelect(null);
              }}
            >
              <Trash2 />
              Hapus
            </Button>
          </>
        ) : (
          <p className="text-sm text-charcoal">
            {design.stickers.length
              ? "Klik stikernya buat geser, putar, atau perbesar."
              : "Klik stiker buat ditempel di foto."}
          </p>
        )}
      </div>
    </div>
  );
}

function StickerArt({ content }: { content: string }) {
  return (
    <Drawing
      box="-52 -52 104 104"
      content={content}
      className="size-18 max-w-full md:size-22"
      ref={(el) => {
        if (!el) return;
        const b = el.getBBox();
        const s = Math.max(b.width, b.height) + 6;
        el.setAttribute("viewBox", `${b.x + b.width / 2 - s / 2} ${b.y + b.height / 2 - s / 2} ${s} ${s}`);
      }}
    />
  );
}

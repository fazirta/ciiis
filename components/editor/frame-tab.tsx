"use client";

import { Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FRAME_LIST, FRAMES } from "@/lib/frames";
import { cn } from "@/lib/cn";
import type { CustomFrame } from "@/lib/custom-frame";
import { renderPreview } from "@/lib/render/export";
import { isDuo, drawFrame, frameColor, type Design } from "@/lib/design";
import { useSession } from "@/lib/session";
import { listCustomFrames } from "@/lib/storage";
import { CanvasThumb } from "./canvas-thumb";

const HEIGHT = "h-25 md:h-36";

function Option({
  active,
  name,
  onSelect,
  design,
}: {
  active: boolean;
  name: string;
  onSelect: () => void;
  design: Design;
}) {
  const cacheKey = [
    design.frame,
    design.custom?.id,
    design.frame === "custom" ? "" : design.color[design.frame],
    design.photos.map((photo) => photo.id).join(),
    design.filter,
  ].join("|");
  const art = drawFrame(design);
  const landscape = art.w > art.h;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onSelect}
      className="group grid shrink-0 snap-start content-start justify-items-center gap-1 rounded-sm"
    >
      <span
        className={cn(
          "block p-1 transition-colors",
          active ? "bg-ink" : "bg-transparent group-hover:bg-silver",
        )}
      >
        <CanvasThumb
          cacheKey={cacheKey}
          render={() => renderPreview({ ...design, stickers: [], strokes: [] }, 260, landscape ? 320 : 150)}
          className={cn("w-auto", landscape ? "h-17 md:h-22" : HEIGHT)}
        />
      </span>
      <span className={cn("text-sm", active ? "font-extrabold" : "font-semibold text-charcoal")}>{name}</span>
    </button>
  );
}

export function FrameTab() {
  const design = useSession((s) => s.design);
  const { selectFrame, selectCustomFrame, update } = useSession.getState();
  const [customFrames, setCustomFrames] = useState<CustomFrame[]>([]);
  useEffect(() => void listCustomFrames().then(setCustomFrames), []);
  const f = design.frame === "custom" ? null : FRAMES[design.frame];
  const duoTheme = isDuo(design);
  return (
    <div className="grid gap-2 md:gap-6">
      <div className="-mx-4 flex snap-x scroll-px-4 [scrollbar-width:none] gap-2.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:gap-x-3.5 md:gap-y-4 md:overflow-visible md:px-0">
        {(duoTheme ? [] : customFrames).map((custom) => (
          <Option
            key={custom.id}
            name={custom.name}
            active={design.frame === "custom" && design.custom?.id === custom.id}
            onSelect={() => selectCustomFrame(custom)}
            design={{ ...design, frame: "custom", custom }}
          />
        ))}
        {(duoTheme ? [FRAMES.duo] : FRAME_LIST).map((x) => (
          <Option
            key={x.id}
            name={x.name}
            active={design.frame === x.id}
            onSelect={() => selectFrame(x.id)}
            design={{ ...design, frame: x.id }}
          />
        ))}
        {duoTheme ? null : (
          <Link
            href="/frame/buat?back=result"
            className="grid shrink-0 snap-start content-start justify-items-center gap-1 rounded-sm text-sm font-semibold"
          >
            <span
              className={cn(
                "grid w-18 place-items-center border-2 border-dashed border-charcoal p-1",
                HEIGHT,
              )}
            >
              <Plus className="size-7" />
            </span>
            Bikin sendiri
          </Link>
        )}
      </div>
      <div className="-mx-4 -my-1 flex min-h-12 [scrollbar-width:none] items-center gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {f ? (
          f.colors.length > 1 &&
          f.colors.map((color) => (
            <button
              key={color.id}
              type="button"
              aria-label={`Warna ${color.name}`}
              aria-pressed={frameColor(design, f.id).id === color.id}
              onClick={() => update({ color: { ...design.color, [f.id]: color.id } })}
              className="size-9 shrink-0 rounded-full border-2 border-white outline-2 outline-silver transition-[outline-color] aria-pressed:outline-[3px] aria-pressed:outline-ink"
              style={{ background: color.cover ?? color.paper }}
            />
          ))
        ) : design.custom ? (
          <Link
            href={`/frame/buat?id=${design.custom.id}&back=result`}
            className="inline-flex items-center gap-2 rounded-full bg-gray px-4 py-2 font-bold"
          >
            <Pencil className="size-4" />
            Edit frame ini
          </Link>
        ) : null}
      </div>
    </div>
  );
}

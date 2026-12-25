"use client";

import { SliderField } from "@/components/ui/fields";
import { cn } from "@/lib/cn";
import { FILTERS } from "@/lib/render/filters";
import { preparePhoto } from "@/lib/render/photo";
import { canvas } from "@/lib/render/canvas";
import { cropArea } from "@/lib/render/strip";
import { activeFilter } from "@/lib/design";
import { useSession } from "@/lib/session";
import { CanvasThumb } from "./canvas-thumb";

export function FilterTab() {
  const design = useSession((s) => s.design);
  const update = useSession((s) => s.update);
  const current = activeFilter(design);
  const sample = design.photos[0];
  if (!sample) return null;
  return (
    <div className="grid gap-2 md:gap-6">
      <div className="-mx-4 flex snap-x scroll-px-4 [scrollbar-width:none] gap-2.5 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-x-3 md:gap-y-4 md:overflow-visible md:px-0">
        {FILTERS.map((f) => {
          const active = f.id === current.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => update({ filter: f.id, strength: 1 })}
              className="group grid shrink-0 snap-start justify-items-center gap-1.5 rounded-sm"
            >
              <span className={cn("block p-1 md:w-full", active ? "bg-ink" : "group-hover:bg-silver")}>
                <FilterCanvas id={sample.id} filter={f.id} />
              </span>
              <span className={cn("text-sm", active ? "font-extrabold" : "font-semibold text-charcoal")}>
                {f.name}
              </span>
            </button>
          );
        })}
      </div>
      <div className="min-h-11">
        {current.recipe ? (
          <SliderField
            label="Intensitas"
            value={design.strength}
            min={0.2}
            step={0.05}
            onChange={(strength) => update({ strength }, "strength")}
            text={`${Math.round(design.strength * 100)} persen`}
          />
        ) : null}
      </div>
    </div>
  );
}

function FilterCanvas({ id, filter }: { id: string; filter: string }) {
  const create = async () => {
    const photo = useSession.getState().design.photos.find((p) => p.id === id)!;
    const s = await preparePhoto(
      photo,
      FILTERS.find((f) => f.id === filter)!,
      1,
      420,
    );
    const [el, ctx] = canvas(168, 124);
    const a = cropArea(s.w, s.h, 168, 124, s.crop);
    if (s.mirror) {
      ctx.translate(168, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(s.image, a.x, a.y, a.w, a.h, 0, 0, 168, 124);
    return el;
  };
  return (
    <CanvasThumb cacheKey={`${id}|${filter}`} render={create} className="h-20 w-auto md:h-auto md:w-full" />
  );
}

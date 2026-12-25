"use client";

import { cn } from "@/lib/cn";
import type { EventStrip } from "@/lib/event";

export function StripList({
  strips,
  onSelect,
  badge,
  className,
}: {
  strips: readonly EventStrip[];
  onSelect: (s: EventStrip) => void;
  badge?: (s: EventStrip) => string | null;
  className?: string;
}) {
  return (
    <ul className={cn("columns-2 gap-3 sm:columns-3 md:columns-4 md:gap-5 lg:columns-5", className)}>
      {strips.map((s) => {
        const label = badge?.(s) || s.name;
        return (
          <li key={s.id} className="mb-4 break-inside-avoid md:mb-6">
            <button
              type="button"
              onClick={() => onSelect(s)}
              className="group block w-full rounded-sm text-left"
            >
              <img
                src={s.thumb}
                alt={s.name ? "Buka strip" : "Buka strip tanpa nama"}
                width={s.w}
                height={s.h}
                loading="lazy"
                decoding="async"
                className={cn(
                  "block h-auto w-full bg-current/10 transition-[rotate,opacity] duration-300 ease-bounce group-hover:-rotate-1",
                  s.hidden && "opacity-35",
                )}
              />
              {label ? <span className="mt-1.5 block truncate leading-tight font-bold">{label}</span> : null}
              {s.note ? (
                <span className="mt-0.5 line-clamp-3 block text-[15px] leading-snug break-words opacity-80">
                  {s.note}
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

"use client";

import { cn } from "@/lib/kelas";
import type { StripAcara } from "@/lib/acara";

export function DaftarStrip({
  strip,
  pilih,
  tanda,
  className,
}: {
  strip: readonly StripAcara[];
  pilih: (s: StripAcara) => void;
  tanda?: (s: StripAcara) => string | null;
  className?: string;
}) {
  return (
    <ul className={cn("columns-2 gap-3 sm:columns-3 md:columns-4 md:gap-5 lg:columns-5", className)}>
      {strip.map((s) => {
        const t = tanda?.(s);
        return (
          <li key={s.id} className="mb-4 break-inside-avoid md:mb-6">
            <button
              type="button"
              onClick={() => pilih(s)}
              className="group block w-full rounded-sm text-left"
              aria-label={`Buka strip ${s.nama || "tanpa nama"}`}
            >
              <img
                src={s.kecil}
                alt=""
                width={s.w}
                height={s.h}
                loading="lazy"
                decoding="async"
                className={cn(
                  "block h-auto w-full bg-current/10 transition-[rotate,opacity] duration-300 ease-pantul group-hover:-rotate-1",
                  s.sembunyi && "opacity-35",
                )}
              />
              {t || s.nama ? (
                <span className="mt-1.5 block truncate leading-tight font-bold">{t || s.nama}</span>
              ) : null}
              {s.ucapan ? (
                <span className="mt-0.5 line-clamp-3 block text-[15px] leading-snug break-words opacity-80">
                  {s.ucapan}
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

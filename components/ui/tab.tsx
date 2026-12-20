"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/kelas";
import { pindahPanah } from "@/lib/panah";

export function BarisTab<K extends string>({
  label,
  tab,
  nilai,
  ubah,
}: {
  label: string;
  tab: readonly { id: K; nama: string; Ikon: LucideIcon }[];
  nilai: K;
  ubah: (k: K) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={pindahPanah}
      className="flex border-t-2 border-abu md:order-1 md:border-t-0 md:border-b-2 md:px-3"
    >
      {tab.map(({ id, nama, Ikon }) => {
        const aktif = id === nilai;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={aktif}
            tabIndex={aktif ? 0 : -1}
            onClick={() => ubah(id)}
            className={cn(
              "relative grid flex-1 justify-items-center gap-0.5 pt-2.5 pb-2 text-[13px] font-bold transition-colors focus-visible:shadow-none focus-visible:-outline-offset-3 md:py-3.5",
              aktif ? "text-tinta" : "text-arang hover:text-tinta",
            )}
          >
            <Ikon className="size-6" strokeWidth={aktif ? 2.6 : 2} />
            {nama}
            {aktif ? (
              <span className="absolute inset-x-3 -top-0.5 h-1 bg-tinta md:top-auto md:-bottom-0.5" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

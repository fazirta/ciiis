"use client";

import type { CSSProperties } from "react";
import { Drawing } from "@/components/drawing";
import { PhotoThumb } from "@/components/photo-thumb";
import { LoadingBar } from "@/components/ui/loading-bar";
import { Sheet } from "@/components/ui/sheet";
import { C } from "@/lib/art/base";
import { currentOs } from "@/lib/browser";
import type { Photo } from "@/lib/design";

const FACE = `<circle r="21" fill="#fff"/><g fill="none" stroke="${C.ink}" stroke-width="3.8" stroke-linecap="round"><path class="eyes" d="M-7.5 -4v.01M7.5 -4v.01" stroke-width="6.5"/><path d="M-8.5 5q8.5 8.5 17 0"/></g>`;
const BACKGROUNDS = [C.red, C.blue, C.yellow, C.green];
const CLOUDS = { ios: "iCloud", android: "Google Foto", other: null };

function Status({ done, total, leaving }: { done: number; total: number; leaving: boolean }) {
  if (leaving) return "Fotonya udah masuk. Lagi buka hasilnya.";
  if (total > 1) return `Foto ${Math.min(done + 1, total)} dari ${total}`;
  if (total) return "Tunggu sebentar ya.";
  const cloud = CLOUDS[currentOs()];
  return cloud
    ? `Udah milih? Tunggu sebentar ya, foto dari ${cloud} harus di-download dulu.`
    : "Udah milih? Tunggu sebentar ya.";
}

export type GalleryProgress = { open: boolean; photos: Photo[]; total: number };

export function GallerySheet({
  open,
  photos,
  total,
  max,
  leaving,
  onClose,
}: GalleryProgress & { max: number; leaving: boolean; onClose: () => void }) {
  const slots = total || max;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      disablePointerDismissal
      title={total ? "Lagi nyiapin foto kamu" : "Nunggu foto dari galeri"}
      description={
        <span role="status" className="block min-h-[2lh]">
          <Status done={photos.length} total={total} leaving={leaving} />
        </span>
      }
    >
      <ol className="flex gap-2 rounded-md bg-ink p-2" style={{ maxWidth: slots * 104 + 8 }}>
        {Array.from({ length: slots }, (_, i) => (
          <li
            key={i}
            className="aspect-square min-w-0 flex-1 overflow-hidden"
            style={{ background: BACKGROUNDS[i % BACKGROUNDS.length] }}
          >
            {photos[i] ? (
              <span className="block size-full animate-[pop_.35s_var(--ease-bounce)]">
                <PhotoThumb photo={photos[i]} alt={`Foto ${i + 1}`} />
              </span>
            ) : (
              <Drawing
                box="-32 -32 64 64"
                content={FACE}
                className="alive size-full animate-[hop_.9s_var(--delay)_infinite]"
                style={{ "--delay": `${i * 0.12}s` } as CSSProperties}
              />
            )}
          </li>
        ))}
      </ol>
      <LoadingBar className="mt-4" />
    </Sheet>
  );
}

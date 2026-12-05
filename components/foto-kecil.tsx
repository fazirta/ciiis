"use client";

import { cn } from "@/lib/kelas";
import type { Foto } from "@/lib/rancangan";
import { useBlobUrl } from "./use-blob-url";

export function FotoKecil({ foto, alt, className }: { foto: Foto; alt: string; className?: string }) {
  const url = useBlobUrl(foto.blob);
  return url ? (
    <img
      src={url}
      alt={alt}
      draggable={false}
      className={cn("block size-full object-cover", foto.cermin && "-scale-x-100", className)}
    />
  ) : null;
}

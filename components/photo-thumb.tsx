"use client";

import { cn } from "@/lib/cn";
import type { Photo } from "@/lib/design";
import { useBlobUrl } from "./use-blob-url";

export function PhotoThumb({ photo, alt, className }: { photo: Photo; alt: string; className?: string }) {
  const url = useBlobUrl(photo.blob);
  return url ? (
    <img
      src={url}
      alt={alt}
      draggable={false}
      className={cn("block size-full object-cover", photo.mirror && "-scale-x-100", className)}
    />
  ) : null;
}

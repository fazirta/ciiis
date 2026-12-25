"use client";

import { useRef, type ReactNode } from "react";
import { notify } from "@/components/ui/toaster";
import { buttonClass, type ButtonStyle } from "@/components/ui/button";
import { photoFromFile } from "@/lib/render/photo";
import type { Photo } from "@/lib/design";

export function GalleryPicker({
  max,
  onPick,
  scene,
  children,
  className,
  plain,
  ...style
}: ButtonStyle & {
  max: number;
  onPick: (photos: Photo[]) => void;
  scene?: (i: number) => Photo["scene"];
  children: ReactNode;
  className?: string;
  plain?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const pick = async (files: File[]) => {
    const photos: Photo[] = [];
    for (const file of files.slice(0, max)) {
      try {
        photos.push(await photoFromFile(file, scene?.(photos.length) ?? null));
      } catch {
        notify(`${file.name} nggak bisa dibuka. Coba foto lain (JPG atau PNG).`);
      }
    }
    if (photos.length) onPick(photos);
  };
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className={plain ? className : buttonClass(style, className)}
      >
        {children}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple={max > 1}
        hidden
        onChange={(e) => {
          void pick(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
    </>
  );
}

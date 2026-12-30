"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { notify } from "@/components/ui/toaster";
import { buttonClass, type ButtonStyle } from "@/components/ui/button";
import { currentOs } from "@/lib/browser";
import { photoFromFile } from "@/lib/render/photo";
import { wait } from "@/lib/wait";
import type { Photo } from "@/lib/design";
import { GallerySheet, type GalleryProgress } from "./gallery-sheet";

type Options = {
  max: number;
  onOpen?: () => void;
  onPick: (photos: Photo[]) => void;
  scene?: (i: number) => Photo["scene"];
};

const LATE_CANCEL = 5000;
const TIME_TO_PAINT = 40;
const closed = (p: GalleryProgress) => ({ ...p, open: false });

export function useGallery({ max, onOpen, onPick, scene }: Options) {
  const input = useRef<HTMLInputElement>(null);
  const request = useRef({ at: 0, stopped: false });
  const [progress, setProgress] = useState<GalleryProgress>({ open: false, photos: [], total: 0 });
  const [leaving, startLeaving] = useTransition();

  useEffect(() => {
    const el = input.current;
    request.current = { at: 0, stopped: false };
    // iOS also reports "cancel" when a photo fails to download from iCloud.
    const cancel = () => {
      setProgress(closed);
      if (currentOs() !== "other" && Date.now() - request.current.at > LATE_CANCEL)
        notify(
          "Belum ada foto yang masuk. Kalau tadi udah milih, coba lagi pas internetnya lancar ya.",
          6000,
        );
    };
    el?.addEventListener("cancel", cancel);
    return () => {
      el?.removeEventListener("cancel", cancel);
      request.current.stopped = true;
      setProgress(closed);
    };
  }, []);

  const open = () => {
    onOpen?.();
    request.current = { at: Date.now(), stopped: false };
    setProgress({ open: true, photos: [], total: 0 });
    input.current?.click();
  };

  const receive = async (files: File[]) => {
    const mine = request.current;
    if (mine.stopped) return;
    const photos: Photo[] = [];
    const queue = [...files];
    const show = () =>
      setProgress({ open: true, photos: [...photos], total: Math.min(max, photos.length + queue.length) });
    show();
    while (queue.length && photos.length < max && !mine.stopped) {
      const file = queue.shift()!;
      try {
        photos.push(await photoFromFile(file, scene?.(photos.length) ?? null));
      } catch {
        notify(`${file.name} nggak bisa dibuka. Coba foto lain (JPG atau PNG).`);
      }
      if (!mine.stopped) show();
      await wait(TIME_TO_PAINT);
    }
    if (mine.stopped) return;
    if (queue.length) notify(`Cuma ${max} foto pertama yang dipakai`);
    startLeaving(() => {
      if (photos.length) onPick(photos);
      setProgress(closed);
    });
  };

  const view = (
    <>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={max > 1}
        hidden
        onChange={(e) => {
          void receive(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <GallerySheet
        {...progress}
        max={max}
        leaving={leaving}
        onClose={() => {
          request.current.stopped = true;
          setProgress(closed);
        }}
      />
    </>
  );
  return { open, view };
}

export function GalleryPicker({
  max,
  onOpen,
  onPick,
  scene,
  children,
  className,
  ...style
}: ButtonStyle & Options & { children: ReactNode; className?: string }) {
  const gallery = useGallery({ max, onOpen, onPick, scene });
  return (
    <>
      <button type="button" onClick={gallery.open} className={buttonClass(style, className)}>
        {children}
      </button>
      {gallery.view}
    </>
  );
}

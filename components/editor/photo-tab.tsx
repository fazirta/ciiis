"use client";

import { ArrowLeft, ArrowRight, Camera, FlipHorizontal2, ImagePlus } from "lucide-react";
import { PhotoThumb } from "@/components/photo-thumb";
import { GalleryPicker } from "@/components/camera/gallery-picker";
import { SliderField } from "@/components/ui/fields";
import { buttonClass, LinkButton, Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { isDuo, photoCount } from "@/lib/design";
import { useSession } from "@/lib/session";

export function PhotoTab({ selected, onSelect }: { selected: number; onSelect: (i: number) => void }) {
  const design = useSession((s) => s.design);
  const { update, updatePhoto } = useSession.getState();
  const photo = design.photos[selected];
  const used = photoCount(design);
  const duoTheme = isDuo(design);
  const swap = (index: number) => {
    const photos = design.photos.slice();
    [photos[selected], photos[index]] = [photos[index], photos[selected]];
    update({ photos });
    onSelect(index);
  };
  if (!photo) return null;
  return (
    <div className="grid gap-1.5 md:gap-5">
      <div className="flex items-end gap-2">
        {design.photos.map((x, i) => (
          <button
            key={x.id}
            type="button"
            aria-label={`Foto ${i + 1}${i >= used ? ", cadangan" : ""}`}
            aria-pressed={i === selected}
            onClick={() => onSelect(i)}
            className="min-w-0 flex-1 rounded-sm"
          >
            <span
              className={cn(
                "block aspect-4/3 overflow-hidden border-4",
                i === selected ? "border-yellow" : "border-transparent",
                i >= used && "opacity-45",
              )}
            >
              <PhotoThumb photo={x} alt="" />
            </span>
            <span className="mt-0.5 block text-center text-xs font-semibold text-charcoal">
              {i >= used ? "Cadangan" : `Foto ${i + 1}`}
            </span>
          </button>
        ))}
      </div>
      <SliderField
        label="Zoom"
        value={photo.crop.s}
        min={1}
        max={3}
        step={0.01}
        onChange={(s) => updatePhoto(photo.id, { crop: { ...photo.crop, s } }, `zoom-${photo.id}`)}
        text={`${photo.crop.s.toFixed(1)} kali`}
      />
      <div className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        {duoTheme ? null : (
          <LinkButton href={`/foto/kamera?retake=${selected}`} variant="muted" size="small">
            <Camera />
            Foto ulang
          </LinkButton>
        )}
        <GalleryPicker
          max={1}
          variant="muted"
          size="small"
          scene={() => photo.scene}
          onPick={([next]) => update({ photos: design.photos.map((x, i) => (i === selected ? next : x)) })}
        >
          <ImagePlus />
          Ganti
        </GalleryPicker>
        <Button variant="muted" size="small" onClick={() => updatePhoto(photo.id, { mirror: !photo.mirror })}>
          <FlipHorizontal2 />
          Mirror
        </Button>
        {duoTheme ? null : (
          <>
            <button
              type="button"
              aria-label="Pindah ke depan"
              disabled={selected === 0}
              onClick={() => swap(selected - 1)}
              className={buttonClass({ variant: "muted", size: "small" }, "px-3")}
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              aria-label="Pindah ke belakang"
              disabled={selected >= design.photos.length - 1}
              onClick={() => swap(selected + 1)}
              className={buttonClass({ variant: "muted", size: "small" }, "px-3")}
            >
              <ArrowRight />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

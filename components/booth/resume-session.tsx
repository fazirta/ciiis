"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PhotoThumb } from "@/components/photo-thumb";
import { GalleryPicker } from "@/components/camera/gallery-picker";
import { LinkButton, Button } from "@/components/ui/button";
import { MAX_SHOTS, requiredPhotos } from "@/lib/design";
import { useSession } from "@/lib/session";
import { track } from "@/lib/track";

export function ResumeSession() {
  const restore = useSession((s) => s.restore);
  const startNew = useSession((s) => s.startNew);
  const design = useSession((s) => s.design);
  const { photos } = design;
  useEffect(() => void restore(), [restore]);
  if (!photos.length) return null;
  return (
    <div className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-lg bg-gray p-4 md:p-5">
      <div className="flex gap-1.5">
        {photos.slice(0, 4).map((photo, i) => (
          <span key={photo.id} className="block h-13 w-16 overflow-hidden bg-silver">
            <PhotoThumb photo={photo} alt={`Foto ${i + 1}`} />
          </span>
        ))}
      </div>
      <p className="min-w-50 flex-1 font-bold">Foto terakhir kamu masih ada</p>
      <div className="flex gap-2">
        <LinkButton
          href={photos.length < requiredPhotos(design) ? "/foto/kamera" : "/foto/hasil"}
          size="small"
        >
          Lanjut edit
        </LinkButton>
        <Button variant="plain" size="small" onClick={() => startNew()}>
          Hapus
        </Button>
      </div>
    </div>
  );
}

export function FromGallery() {
  const router = useRouter();
  return (
    <GalleryPicker
      max={MAX_SHOTS}
      variant="outline"
      size="large"
      onOpen={() => router.prefetch("/foto/hasil?new")}
      onPick={(photos) => {
        const s = useSession.getState();
        s.startNew({ photos, theme: null, frame: "polos" });
        track("photos_finished", { mode: "booth", theme: "free", gallery: true });
        router.push("/foto/hasil?new");
      }}
    >
      Pilih dari galeri
    </GalleryPicker>
  );
}

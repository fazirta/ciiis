"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { CameraFallback } from "@/components/camera/camera-intro";
import { CameraScreen } from "@/components/camera/camera-screen";
import { findFrame } from "@/lib/frames";
import { findTheme, THEMES } from "@/lib/themes";
import { THEME_FRAMES } from "@/lib/theme-frames";
import { drawFrame, requiredPhotos, type Photo } from "@/lib/design";
import { sceneWidth } from "@/lib/art/people";
import { useSession } from "@/lib/session";
import { track } from "@/lib/track";

export function BoothCamera() {
  const router = useRouter();
  const query = useSearchParams();
  const session = useSession();
  const design = session.design;
  const retake = query.get("retake");
  const count = requiredPhotos(design);
  const only = retake === null ? undefined : Math.min(count - 1, Math.max(0, Number(retake) || 0));
  const requested = query.get("theme") ?? query.get("frame");
  const done = useRef<string | null>(null);

  useEffect(() => router.prefetch("/foto/hasil?new"), [router]);
  useEffect(() => {
    const s = useSession.getState();
    if (!requested) {
      void s.restore();
      return;
    }
    if (done.current === requested) return;
    done.current = requested;
    const theme = findTheme(query.get("theme"));
    const f = findFrame(query.get("frame"));
    const start = f
      ? { frame: f.id, theme: f.theme }
      : { frame: theme ? THEME_FRAMES[theme.id] : ("polos" as const), theme: theme?.id ?? null };
    s.startNew(start);
    track("theme_picked", {
      theme: start.theme ?? "free",
      frame: start.frame,
      picked: f ? "frame" : "theme",
    });
    router.replace("/foto/kamera");
  }, [query, requested, router]);

  const theme = design.theme ? THEMES[design.theme] : null;
  const slots = drawFrame(design).slots;
  const viewArea = (i: number) => slots.find((s) => s.photo === i) ?? slots[0];

  const save = (i: number, photo: Photo) => {
    const photos = useSession.getState().design.photos.slice();
    photos[Math.min(i, photos.length)] = photo;
    useSession.getState().setPhotos(photos);
  };

  if (!session.ready) return <CameraFallback />;
  return (
    <CameraScreen
      title={design.event?.name ?? theme?.name ?? "Gaya bebas"}
      close={only !== undefined ? "/foto/hasil" : design.event ? `/h/${design.event.id}` : "/foto"}
      photos={design.photos}
      count={count}
      only={only}
      viewArea={viewArea}
      prompt={(i) => theme?.scenes[i].prompt ?? `Foto ${i + 1}, gaya bebas`}
      prop={(i) => {
        const slot = viewArea(i);
        const W = sceneWidth(slot.w, slot.h);
        return theme ? { box: `0 0 ${W} 120`, content: theme.scenes[i].prop(W) } : null;
      }}
      scene={(i) => (design.theme ? { theme: design.theme, i } : null)}
      sceneToggle={
        theme
          ? { active: design.showProps, onChange: (showProps) => session.update({ showProps }) }
          : undefined
      }
      note={
        design.event ? "Foto baru masuk album setelah kamu kirim." : "Foto kamu nggak di-upload ke mana-mana."
      }
      activity={{ mode: design.event ? "event" : "booth", theme: design.theme ?? "free" }}
      onSave={save}
      onDone={() => router.push(only === undefined ? "/foto/hasil?new" : "/foto/hasil")}
    />
  );
}

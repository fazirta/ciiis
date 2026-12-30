"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CanvasThumb } from "@/components/editor/canvas-thumb";
import { useGallery } from "@/components/camera/gallery-picker";
import { FrameField } from "@/components/frame/frame-field";
import { ColorPicker } from "@/components/ui/fields";
import { Button } from "@/components/ui/button";
import { samplePath, sampleSize, sampleSizes } from "@/lib/samples";
import { FRAMES, initialTexts, longDate, type FrameId } from "@/lib/frames";
import { cn } from "@/lib/cn";
import type { Photo } from "@/lib/design";
import { sampleContent } from "@/lib/render/sample-photos";
import { composeStrip } from "@/lib/render/strip";
import { useSession } from "@/lib/session";
import { track } from "@/lib/track";

const subscribeNever = () => () => {};
const useToday = () =>
  useSyncExternalStore(
    subscribeNever,
    () => longDate(),
    () => "",
  );

export function TryFrame({
  id,
  alt,
  examples,
}: {
  id: FrameId;
  alt: string;
  examples: readonly Record<string, string>[];
}) {
  const f = FRAMES[id];
  const router = useRouter();
  const [color, setColor] = useState(f.colors[0].id);
  const [texts, setTexts] = useState<Record<string, string>>({});
  const initial = initialTexts(f, useToday());
  const hasPhotos = useSession((s) => s.design.photos.length > 0);
  const preview = useRef<HTMLDivElement>(null);
  useEffect(() => void useSession.getState().restore(), []);

  const { w, h } = sampleSize(id);
  const modified = color !== f.colors[0].id || Object.keys(texts).length > 0;
  const patch = { color: { [id]: color }, texts: { [id]: texts } };
  const className = cn(
    "relative drop-shadow-[0_18px_30px_rgb(0_0_0/.3)]",
    w > h
      ? "h-auto w-[min(86vw,560px)] rounded-[3%_/_4.7%]"
      : "h-[min(58svh,560px)] w-auto md:h-[min(76svh,760px)]",
  );

  const create = () => {
    const selectedColor = f.colors.find((x) => x.id === color) ?? f.colors[0];
    const text = { ...initialTexts(f, "14 Februari 2027"), ...texts };
    return composeStrip(sampleContent(f.draw(selectedColor, text, { watermark: true }), f), w > h ? 2.4 : 3);
  };

  const start = (photos: Photo[] = []) => {
    useSession.getState().startNew({ frame: id, theme: f.theme, photos, ...patch });
    track("theme_picked", { theme: f.theme ?? "free", frame: id, picked: "frame" });
  };

  const gallery = useGallery({
    max: f.count,
    onOpen: () => router.prefetch("/foto/hasil?new"),
    onPick: (photos) => {
      start(photos);
      track("photos_finished", { mode: "booth", theme: f.theme ?? "free", gallery: true });
      router.push("/foto/hasil?new");
    },
  });

  const applyExample = (example: Record<string, string>) => {
    track("text_idea_used", { frame: id });
    setTexts(example);
    preview.current?.scrollIntoView({
      block: "nearest",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <>
      <div
        ref={preview}
        className="relative grid place-items-center overflow-hidden bg-backdrop px-5 py-10 md:sticky md:top-0 md:row-span-2 md:h-svh md:py-0"
      >
        <div className="-rotate-2">
          {modified ? (
            <CanvasThumb
              cacheKey={`${color}|${JSON.stringify(texts)}`}
              render={create}
              className={className}
            />
          ) : (
            <Image
              src={samplePath(id)}
              alt={alt}
              width={w}
              height={h}
              loading="eager"
              fetchPriority="high"
              sizes={w > h ? "(min-width: 48rem) 560px, 86vw" : sampleSizes(id, 500, 760)}
              className={className}
            />
          )}
        </div>
      </div>
      <div className="px-5 pt-9 md:max-w-150 md:px-0 md:pt-[14svh]">
        <h1 className="text-[14vw] md:text-[min(6.4vw,96px)]">{f.name}</h1>
        <p className="mt-4 text-lg leading-snug text-charcoal md:text-xl">{f.story}</p>
        {f.colors.length > 1 ? (
          <ColorPicker
            label="Warna frame"
            colors={f.colors}
            value={color}
            onChange={setColor}
            className="mt-6"
          />
        ) : null}
        <div className="mt-7 flex flex-wrap gap-2.5">
          <Button
            size="large"
            onClick={() => {
              start();
              router.push("/foto/kamera");
            }}
          >
            Foto pakai frame ini
          </Button>
          {hasPhotos ? (
            <Button
              variant="outline"
              size="large"
              onClick={() => {
                useSession.getState().selectFrame(id, patch);
                router.push("/foto/hasil");
              }}
            >
              Pakai di foto terakhir
            </Button>
          ) : (
            <Button variant="outline" size="large" onClick={gallery.open}>
              Pilih dari galeri
            </Button>
          )}
        </div>
        {gallery.view}
        <div className="mt-10 grid gap-4 border-t-2 border-ink pt-7 sm:grid-cols-2">
          <h2 className="text-2xl sm:col-span-2">Ganti tulisan</h2>
          {f.fields.map((x) => (
            <FrameField
              key={x.id}
              field={x}
              value={texts[x.id] ?? initial[x.id]}
              onChange={(text) => setTexts((all) => ({ ...all, [x.id]: text }))}
            />
          ))}
        </div>
        <h3 className="mt-9 text-xl">Bingung mau nulis apa?</h3>
        <p className="mt-1.5 text-charcoal">Klik salah satu, nanti langsung kepasang di contohnya.</p>
        <ul className="-mx-5 mt-4 flex snap-x scroll-px-5 [scrollbar-width:none] gap-2.5 overflow-x-auto px-5 pb-1 md:mx-0 md:grid md:grid-cols-3 md:px-0">
          {examples.map((example) => (
            <li key={Object.values(example).join()} className="flex w-[62vw] shrink-0 snap-start md:w-auto">
              <button
                type="button"
                aria-pressed={texts === example}
                onClick={() => applyExample(example)}
                className="flex flex-1 flex-col rounded-md border-2 border-silver px-4 py-3.5 text-left text-[15px] leading-snug transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-yellow"
              >
                {f.fields.map((x) =>
                  example[x.id] ? (
                    <span key={x.id} className="py-0.5 first:font-bold">
                      {example[x.id]}
                    </span>
                  ) : null,
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

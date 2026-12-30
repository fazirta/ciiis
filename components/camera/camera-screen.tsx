"use client";

import { ImagePlus, RefreshCw, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PhotoThumb } from "@/components/photo-thumb";
import { Drawing } from "@/components/drawing";
import { notify } from "@/components/ui/toaster";
import { buttonClass } from "@/components/ui/button";
import { COUNTDOWNS, useSettings } from "@/lib/settings";
import { cn } from "@/lib/cn";
import { createPhoto } from "@/lib/render/photo";
import { flowerPath } from "@/lib/art/shapes";
import type { Photo } from "@/lib/design";
import type { Slot } from "@/lib/frames";
import { speak, wakeAudio, beep, shutter, stopSpeaking } from "@/lib/sound";
import { track, type Mode } from "@/lib/track";
import { wait } from "@/lib/wait";
import { GalleryPicker } from "./gallery-picker";
import { CameraSettings } from "./camera-settings";
import { PermissionHelp } from "./permission-help";
import { recordClip } from "./record-clip";
import { ShutterButton } from "./shutter-button";
import { useCamera } from "./use-camera";

export type ViewArea = Pick<Slot, "w" | "h" | "r" | "shape">;
export type SidePanel = { position: "left" | "right"; content: (i: number) => ReactNode };
type Props = {
  title: string;
  close: string | (() => void);
  photos: readonly (Photo | undefined)[];
  count: number;
  only?: number;
  viewArea: (i: number) => ViewArea;
  prompt: (i: number) => string;
  prop?: (i: number) => { box: string; content: string } | null;
  scene?: (i: number) => Photo["scene"];
  sceneToggle?: { active: boolean; onChange: (b: boolean) => void };
  side?: SidePanel;
  note: string;
  activity: { mode: Mode; theme: string };
  onSave: (i: number, photo: Photo) => void;
  onDone: () => void;
};
type Phase = "ready" | "prompt" | "countdown" | "frozen";

const PEEK = 0.42;
const ICON = { variant: "plain", size: "icon" } as const;

export function CameraScreen(p: Props) {
  const settings = useSettings();
  const camera = useCamera();
  const { status, start, video } = camera;
  const emptySlots = Array.from({ length: p.count }, (_, i) => i).filter((i) => !p.photos[i]);
  const [selected, setSelected] = useState<number | null>(p.only ?? null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [active, setActive] = useState(0);
  const [count, setCount] = useState(0);
  const [flash, setFlash] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const cameraReported = useRef(false);
  const usedGallery = useRef(false);

  const index = phase === "ready" ? (selected ?? emptySlots[0] ?? p.count - 1) : active;
  const viewArea = p.viewArea(index);
  const prop = p.prop?.(index);
  const mirror = camera.front && settings.mirror;
  const screenLight = settings.screenLight && camera.front && status === "on";
  const filled = emptySlots.length === 0;
  const { side } = p;
  const { mode, theme } = p.activity;

  useEffect(() => {
    void useSettings.persist.rehydrate();
    let cancelled = false;
    const startIfAllowed = async () => {
      if (!useSettings.getState().cameraAllowed) return;
      const permission = await navigator.permissions
        ?.query({ name: "camera" as PermissionName })
        .catch(() => null);
      if (!cancelled && permission?.state !== "denied") void start();
    };
    void startIfAllowed();
    return () => {
      cancelled = true;
      controller.current?.abort();
      stopSpeaking();
    };
  }, [start]);

  useEffect(() => {
    if (status === "on") useSettings.getState().update({ cameraAllowed: true });
  }, [status]);

  useEffect(() => {
    if (status === "idle" || status === "requesting") return;
    if (status !== "on") return track("camera_failed", { mode, theme, reason: status });
    if (!cameraReported.current) track("camera_ready", { mode, theme });
    cameraReported.current = true;
  }, [status, mode, theme]);

  const finish = () => {
    if (p.only === undefined) track("photos_finished", { mode, theme, gallery: usedGallery.current });
    p.onDone();
  };

  const snap = async (i: number, signal: AbortSignal) => {
    const v = video.current;
    if (!v?.videoWidth) throw new Error("Video is not ready");
    const { countdown, sound, readAloud } = useSettings.getState();
    const text = p.prompt(i);
    setActive(i);
    setPhase("prompt");
    if (readAloud) speak(text);
    await wait(readAloud ? 1900 : 1300, signal);
    setPhase("countdown");
    const recording = recordClip(v);
    try {
      for (let d: number = countdown; d > 0; d--) {
        setCount(d);
        if (sound) beep(d === 1 ? 1180 : 780);
        await wait(1000, signal);
      }
    } catch (e) {
      recording.cancel();
      throw e;
    }
    const clip = recording.finish();
    if (sound) shutter();
    navigator.vibrate?.(35);
    setFlash((n) => n + 1);
    setPhase("frozen");
    v.pause();
    try {
      const photo = await createPhoto(v, v.videoWidth, v.videoHeight, mirror, p.scene?.(i) ?? null);
      p.onSave(i, { ...photo, clip });
      await wait(850, signal);
    } finally {
      void v.play().catch(() => {});
    }
  };

  const shoot = async () => {
    if (controller.current) {
      controller.current.abort();
      return;
    }
    wakeAudio();
    if (filled && selected === null) return finish();
    const c = new AbortController();
    controller.current = c;
    const order = selected !== null ? [selected] : settings.continuous ? emptySlots : emptySlots.slice(0, 1);
    const remaining = emptySlots.filter((i) => !order.includes(i)).length;
    try {
      for (const i of order) await snap(i, c.signal);
      if (p.only !== undefined || remaining === 0) finish();
      else setSelected(null);
    } catch (e) {
      if ((e as Error).name !== "AbortError") notify("Foto gagal diambil. Coba lagi ya.");
    } finally {
      controller.current = null;
      setPhase("ready");
      setCount(0);
    }
  };

  const fromGallery = (photos: Photo[]) => {
    const targets = selected !== null ? [selected] : emptySlots;
    photos.slice(0, targets.length).forEach((photo, n) => p.onSave(targets[n], photo));
    setSelected(null);
    usedGallery.current = true;
    if (p.only !== undefined || photos.length >= emptySlots.length) finish();
    else notify(`Kurang ${emptySlots.length - photos.length} foto lagi`);
  };

  const ownRatio = viewArea.w / viewArea.h;
  const thumbRatios = Array.from({ length: p.count }, (_, i) => {
    const area = p.viewArea(i);
    return Math.max(1, area.w / area.h);
  });
  const thumbLimits = {
    "--column": `calc((100svh - 316px) / ${p.count} * ${Math.min(...thumbRatios)})`,
    "--grid": `calc((100svh - 300px) * ${Math.min(...thumbRatios)})`,
  } as CSSProperties;
  const radius = viewArea.r
    ? `${(viewArea.r / viewArea.w) * 100}% / ${(viewArea.r / viewArea.h) * 100}%`
    : undefined;
  const gallery = (size: "large" | "small") => (
    <GalleryPicker
      max={selected !== null ? 1 : emptySlots.length || 1}
      scene={(n) => p.scene?.(selected ?? emptySlots[n] ?? 0) ?? null}
      onPick={fromGallery}
      variant="outline"
      size={size}
    >
      Pakai foto dari galeri
    </GalleryPicker>
  );

  return (
    <main
      className={cn(
        "fixed inset-0 z-20 flex touch-manipulation flex-col overflow-hidden pt-[env(safe-area-inset-top)] pb-[max(12px,env(safe-area-inset-bottom))] transition-colors duration-200 select-none",
        "wide:grid wide:grid-cols-[minmax(0,1fr)_minmax(190px,24vw)] wide:grid-rows-[auto_minmax(0,1fr)] wide:gap-x-6 wide:px-[max(16px,env(safe-area-inset-left))]",
        screenLight ? "bg-white text-ink" : "bg-ink text-white",
      )}
    >
      <header className="flex h-14 shrink-0 items-center gap-1 px-2 wide:col-span-2 wide:px-0">
        {typeof p.close === "string" ? (
          <Link href={p.close} aria-label="Keluar dari kamera" className={buttonClass(ICON)}>
            <X />
          </Link>
        ) : (
          <button
            type="button"
            onClick={p.close}
            aria-label="Keluar dari kamera"
            className={buttonClass(ICON)}
          >
            <X />
          </button>
        )}
        <p className="min-w-0 flex-1 truncate text-center font-bold wide:pl-1 wide:text-left">{p.title}</p>
        {status === "on" ? (
          <>
            <button
              type="button"
              disabled={phase !== "ready"}
              onClick={() =>
                settings.update({
                  countdown: COUNTDOWNS[(COUNTDOWNS.indexOf(settings.countdown) + 1) % COUNTDOWNS.length],
                })
              }
              className={buttonClass({ variant: "plain", size: "small" }, "px-3 tabular-nums")}
            >
              <span className="sr-only">Hitung mundur </span>
              {settings.countdown} dtk
            </button>
            <button
              type="button"
              disabled={phase !== "ready"}
              onClick={() => setSettingsOpen(true)}
              aria-label="Pengaturan kamera"
              className={buttonClass({ variant: "plain", size: "icon" })}
            >
              <SlidersHorizontal />
            </button>
          </>
        ) : (
          <span className="w-12" />
        )}
      </header>

      <div
        className={cn(
          "relative flex min-h-0 flex-1 flex-col wide:row-start-2",
          status !== "on" && "wide:col-span-2",
        )}
      >
        {status === "on" ? (
          <div
            aria-live="assertive"
            className="[container-type:size] grid min-h-19 flex-1 place-items-center px-5 text-center wide:[container-type:normal] wide:min-h-0 wide:flex-none wide:py-3"
          >
            <div
              className={cn(
                "flex items-center gap-4",
                phase === "countdown" && "wide:flex-row wide:gap-4 roomy:flex-col roomy:gap-2.5",
              )}
            >
              {phase === "countdown" ? (
                <span
                  key={count}
                  className="grid size-[min(20vw,80cqh)] shrink-0 animate-[pop_.3s_var(--ease-bounce)] place-items-center rounded-full bg-yellow font-heading text-[min(15vw,60cqh)] leading-none font-black text-ink tabular-nums wide:size-[clamp(40px,10vh,92px)] wide:text-[clamp(30px,7.6vh,70px)] roomy:size-[min(24vw,14svh)] roomy:text-[min(18vw,10.5svh)]"
                >
                  {count}
                </span>
              ) : null}
              <p
                key={`prompt-${index}-${phase === "prompt"}`}
                className={cn(
                  "font-heading leading-[1.02] font-extrabold tracking-tight text-balance wide:text-[clamp(22px,5.6vh,54px)]",
                  phase === "countdown"
                    ? "text-left text-[min(6.6vw,30px,36cqh)] roomy:text-center"
                    : "text-[min(8.4vw,40px,36cqh)]",
                  screenLight ? "text-ink" : "text-yellow",
                  phase === "prompt" && "animate-[pop_.35s_var(--ease-bounce)]",
                )}
              >
                {p.prompt(index)}
              </p>
            </div>
          </div>
        ) : null}

        <div
          className={cn(
            "[container-type:size] grid min-h-0 place-items-center",
            status === "on" ? "flex-[0_1_auto] basis-[min(100vw/var(--ratio),58svh)] wide:flex-1" : "flex-1",
          )}
          style={{ ["--ratio" as string]: side ? ownRatio * (1 + PEEK) : ownRatio }}
        >
          {status !== "on" ? (
            <PermissionHelp
              status={status}
              onStart={() => {
                wakeAudio();
                void start();
              }}
              note={p.note}
              gallery={status === "http" ? null : gallery("large")}
            />
          ) : null}
          <div
            className={cn(
              "relative overflow-hidden bg-black/40 [--peek:0.42] wide:[--peek:1]",
              status !== "on" && "invisible absolute size-px",
            )}
            style={
              side
                ? {
                    aspectRatio: `calc(${ownRatio} * (1 + var(--peek)))`,
                    width: `min(100cqw, calc(100cqh * ${ownRatio} * (1 + var(--peek))))`,
                  }
                : {
                    aspectRatio: ownRatio,
                    width: `min(100cqw, calc(100cqh * ${ownRatio}))`,
                    borderRadius: radius,
                  }
            }
          >
            <div
              className="absolute inset-y-0"
              style={
                side
                  ? {
                      width: "calc(100% / (1 + var(--peek)))",
                      [side.position === "left" ? "right" : "left"]: 0,
                    }
                  : { insetInline: 0 }
              }
            >
              <video
                ref={video}
                playsInline
                muted
                autoPlay
                className={cn("size-full object-cover", mirror && "-scale-x-100")}
              />
            </div>
            {viewArea.shape === "flower" ? (
              <svg
                viewBox={`0 0 ${viewArea.w} ${viewArea.h}`}
                aria-hidden
                className={cn(
                  "absolute inset-0 size-full overflow-visible",
                  screenLight ? "fill-white" : "fill-ink",
                )}
              >
                <path
                  fillRule="evenodd"
                  d={`M-1 -1H${viewArea.w + 1}V${viewArea.h + 1}H-1Z${flowerPath(0, 0, viewArea.w, viewArea.h)}`}
                />
              </svg>
            ) : null}
            {side ? (
              <div
                className="absolute inset-y-0 overflow-hidden"
                style={{
                  width: "calc(100% * var(--peek) / (1 + var(--peek)))",
                  [side.position === "left" ? "left" : "right"]: 0,
                }}
              >
                <div
                  className="absolute inset-y-0"
                  style={{
                    width: "calc(100% / var(--peek))",
                    [side.position === "left" ? "right" : "left"]: 0,
                  }}
                >
                  {side.content(index)}
                </div>
              </div>
            ) : null}
            {prop && p.sceneToggle?.active !== false ? (
              side ? (
                <div
                  className="absolute inset-y-0"
                  style={{
                    width: "calc(200% / (1 + var(--peek)))",
                    [side.position === "left" ? "right" : "left"]: 0,
                  }}
                >
                  <Drawing box={prop.box} content={prop.content} className="size-full" />
                </div>
              ) : (
                <Drawing
                  key={`prop-${index}`}
                  box={prop.box}
                  content={prop.content}
                  className="absolute inset-0 size-full animate-[enter_.4s_var(--ease-bounce)]"
                />
              )
            ) : null}
            {flash ? (
              <span
                key={`flash-${flash}`}
                className="pointer-events-none absolute inset-0 animate-[flash_.5s_ease-out_forwards] bg-white"
              />
            ) : null}
          </div>
        </div>
      </div>

      {status === "on" ? (
        <div className="flex shrink-0 flex-col gap-4 px-4 pt-4 wide:row-start-2 wide:min-h-0 wide:justify-center wide:px-0 wide:pt-0 wide:pb-3 short:wide:gap-3">
          <ol
            style={thumbLimits}
            className="mx-auto flex w-full max-w-90 gap-1.5 wide:grid wide:max-w-[min(11.5rem,var(--column))] wide:grid-cols-1 short:wide:max-w-[min(8rem,var(--grid))] short:wide:grid-cols-2"
          >
            {thumbRatios.map((aspectRatio, i) => {
              const photo = p.photos[i];
              return (
                <li key={i} className="min-w-0 flex-1">
                  <button
                    type="button"
                    disabled={phase !== "ready" || p.only !== undefined || !photo}
                    onClick={() => setSelected((x) => (x === i ? null : i))}
                    aria-label={photo ? `Foto ulang nomor ${i + 1}` : `Foto ${i + 1} belum ada`}
                    aria-pressed={selected === i}
                    className={cn(
                      "relative mx-auto block w-full max-w-full overflow-hidden bg-current/15 outline-offset-2",
                      i === index && "outline-3 outline-yellow",
                    )}
                    style={{ aspectRatio }}
                  >
                    {photo ? (
                      <span className="block size-full animate-[pop_.35s_var(--ease-bounce)]">
                        <PhotoThumb photo={photo} alt="" />
                      </span>
                    ) : (
                      <span className="grid size-full place-items-center font-heading text-lg font-extrabold opacity-50">
                        {i + 1}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mx-auto flex w-full max-w-90 items-center justify-between wide:max-w-46 wide:flex-wrap wide:justify-center wide:gap-x-8 wide:gap-y-3">
            <GalleryPicker
              plain
              max={selected !== null ? 1 : emptySlots.length || 1}
              scene={(n) => p.scene?.(selected ?? emptySlots[n] ?? 0) ?? null}
              onPick={fromGallery}
              className={cn(
                "grid w-16 justify-items-center gap-1 rounded-md py-1 text-sm font-bold wide:order-2 [&_svg]:size-6.5",
                phase !== "ready" && "invisible",
              )}
            >
              <ImagePlus />
              Galeri
            </GalleryPicker>
            <ShutterButton
              expression={phase === "frozen" ? "snap" : phase === "countdown" ? "countdown" : "ready"}
              remaining={phase === "countdown" ? (count - 1) / settings.countdown : 1}
              label={
                phase !== "ready"
                  ? "Stop"
                  : filled && selected === null
                    ? "Selesai"
                    : selected !== null
                      ? `Foto ulang nomor ${selected + 1}`
                      : "Jepret"
              }
              onClick={() => void shoot()}
              className="wide:order-1 wide:mx-8"
            />
            <button
              type="button"
              onClick={() => void camera.flip()}
              disabled={!camera.canFlip}
              className={cn(
                "grid w-16 justify-items-center gap-1 rounded-md py-1 text-sm font-bold disabled:opacity-30 wide:order-3 [&_svg]:size-6.5",
                phase !== "ready" && "invisible",
              )}
            >
              <RefreshCw />
              Putar
            </button>
          </div>
          <p className="-mt-2 text-center text-sm font-semibold opacity-75 wide:mt-0">
            {phase !== "ready"
              ? "Klik tombolnya kalau mau stop"
              : selected !== null
                ? `Klik buat foto ulang nomor ${selected + 1}`
                : filled
                  ? "Udah lengkap, klik buat lanjut"
                  : "Lihat ke kamera ya, jangan ke layar"}
          </p>
        </div>
      ) : null}

      <CameraSettings
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        front={camera.front}
        torch={camera.torch}
        onTorchChange={(b) => void camera.switchTorch(b)}
        sceneToggle={p.sceneToggle}
      />
    </main>
  );
}

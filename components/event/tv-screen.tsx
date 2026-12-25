"use client";

import { Maximize } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import type { EventInfo } from "@/lib/event";
import { cn } from "@/lib/cn";
import { BigScreen } from "./big-screen";
import { useAlbum } from "./use-album";

const INTERVAL = 10_000;
const subscribeNever = () => () => {};
const subscribeFullscreen = (f: () => void) => {
  document.addEventListener("fullscreenchange", f);
  return () => document.removeEventListener("fullscreenchange", f);
};

export function TvScreen({ event }: { event: EventInfo }) {
  const url = useSyncExternalStore(
    subscribeNever,
    () => location.href,
    () => "",
  );
  const key = url.split("#")[1];
  const { strips, error } = useAlbum(event.id, key || undefined, INTERVAL, !!url);
  const fullscreen = useSyncExternalStore(
    subscribeFullscreen,
    () => !!document.fullscreenElement,
    () => false,
  );
  const [moving, setMoving] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    const keepAwake = async () => {
      if (document.visibilityState === "visible")
        lock = await navigator.wakeLock?.request("screen").catch(() => undefined);
    };
    void keepAwake();
    document.addEventListener("visibilitychange", keepAwake);
    return () => {
      document.removeEventListener("visibilitychange", keepAwake);
      void lock?.release();
    };
  }, []);
  useEffect(() => {
    timer.current = setTimeout(() => setMoving(false), 4000);
    return () => clearTimeout(timer.current);
  }, []);
  const wake = () => {
    setMoving(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMoving(false), 2500);
  };

  return (
    <main className={cn("fixed inset-0", !moving && "cursor-none")} onPointerMove={wake}>
      <BigScreen event={event} strips={strips ?? []} link={url.replace(/\/layar.*$/, "")} />
      {error ? (
        <p className="fixed inset-x-0 bottom-0 bg-ink px-5 py-3 text-center font-semibold text-white">
          {error}
        </p>
      ) : null}
      {fullscreen ? null : (
        <Button
          className={cn(
            "fixed right-5 bottom-5 transition-opacity",
            !moving && "opacity-0 focus:opacity-100",
          )}
          onClick={() => void document.documentElement.requestFullscreen?.().catch(() => {})}
        >
          <Maximize />
          Layar penuh
        </Button>
      )}
    </main>
  );
}

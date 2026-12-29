"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { EventStrip } from "@/lib/event";
import { fetchAlbum } from "@/lib/event-client";
import { errorMessage } from "@/lib/request";

export function useAlbum(id: string, key: string | undefined, delay: number, active = true) {
  const [strips, setStrips] = useState<EventStrip[]>();
  const [error, setError] = useState("");
  const version = useRef("");
  const load = useCallback(async () => {
    try {
      const album = await fetchAlbum(id, key, version.current);
      version.current = album.version;
      if (album.strips) setStrips(album.strips);
      setError("");
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [id, key]);
  useEffect(() => {
    if (!active) return;
    const check = () => {
      if (document.visibilityState === "visible") void load();
    };
    const initial = setTimeout(check);
    const t = setInterval(check, delay);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(initial);
      clearInterval(t);
      document.removeEventListener("visibilitychange", check);
    };
  }, [active, delay, load]);
  return { strips, error, load, setStrips };
}

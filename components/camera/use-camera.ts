"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CameraStatus = "idle" | "requesting" | "on" | "denied" | "missing" | "inUse" | "http" | "failed";
type Facing = "user" | "environment";

const REASONS: Record<string, CameraStatus> = {
  NotAllowedError: "denied",
  SecurityError: "denied",
  NotFoundError: "missing",
  OverconstrainedError: "missing",
  NotReadableError: "inUse",
  AbortError: "inUse",
};
const CONSTRAINTS: MediaTrackConstraints = {
  width: { ideal: 1920 },
  height: { ideal: 1440 },
  frameRate: { ideal: 30 },
};

export function useCamera() {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const turn = useRef(0);
  const last = useRef<{ facing: Facing; device?: string }>({ facing: "user" });
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [front, setFront] = useState(true);
  const [devices, setDevices] = useState<string[]>([]);
  const [torch, setTorch] = useState<{ available: boolean; on: boolean }>({ available: false, on: false });

  const cancel = useCallback(() => void turn.current++, []);
  const release = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
  }, []);

  const start = useCallback(
    async (facing: Facing = last.current.facing, deviceId?: string) => {
      const mine = ++turn.current;
      if (!window.isSecureContext) return setStatus("http");
      if (!navigator.mediaDevices?.getUserMedia) return setStatus("failed");
      release();
      setStatus("requesting");
      last.current = { facing, device: deviceId };
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            ...CONSTRAINTS,
            ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: facing } }),
          },
        });
        if (mine !== turn.current) return s.getTracks().forEach((t) => t.stop());
        const track = s.getVideoTracks()[0];
        const v = video.current;
        stream.current = s;
        if (v) {
          v.srcObject = s;
          await v.play().catch(() => {});
        }
        if (mine !== turn.current) return;
        const actualFacing = track.getSettings().facingMode;
        setFront(actualFacing ? actualFacing !== "environment" : facing === "user" || Boolean(deviceId));
        const available = Boolean((track.getCapabilities?.() as { torch?: boolean } | undefined)?.torch);
        setTorch({ available, on: false });
        setStatus("on");
        const inputs = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        if (mine === turn.current)
          setDevices(inputs.filter((d) => d.kind === "videoinput").map((d) => d.deviceId));
      } catch (e) {
        if (mine !== turn.current) return;
        release();
        setStatus(REASONS[(e as DOMException).name] ?? "failed");
      }
    },
    [release],
  );

  const flip = useCallback(() => {
    const isTouchScreen = matchMedia("(pointer: coarse)").matches;
    if (isTouchScreen) return start(last.current.facing === "user" ? "environment" : "user");
    const now = stream.current?.getVideoTracks()[0]?.getSettings().deviceId;
    const i = devices.indexOf(now ?? "");
    return start("user", devices[(i + 1) % devices.length]);
  }, [devices, start]);

  const switchTorch = useCallback(async (on: boolean) => {
    const track = stream.current?.getVideoTracks()[0];
    await track?.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] }).catch(() => {});
    setTorch({ available: true, on });
  }, []);

  useEffect(() => {
    const resume = () => {
      if (document.visibilityState !== "visible" || !stream.current) return;
      const track = stream.current.getVideoTracks()[0];
      if (!track || track.readyState === "ended") void start(last.current.facing, last.current.device);
      else void video.current?.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", resume);
    return () => {
      document.removeEventListener("visibilitychange", resume);
      cancel();
      release();
    };
  }, [cancel, release, start]);

  useEffect(() => {
    if (status !== "on" || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    navigator.wakeLock
      .request("screen")
      .then((sentinel) => {
        if (cancelled) void sentinel.release();
        else lock = sentinel;
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      void lock?.release().catch(() => {});
    };
  }, [status]);

  return { video, status, front, canFlip: devices.length > 1, torch, start, flip, switchTorch };
}

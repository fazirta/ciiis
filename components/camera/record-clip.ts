import type { Clip } from "@/lib/design";

const INTERVAL = 100;
const MAX_FRAMES = 18;
const SHORT_SIDE = 432;

export function recordClip(v: HTMLVideoElement) {
  const { videoWidth: vw, videoHeight: vh } = v;
  const scale = Math.min(1, SHORT_SIDE / Math.min(vw, vh));
  const el = document.createElement("canvas");
  el.width = Math.round(vw * scale);
  el.height = Math.round(vh * scale);
  const ctx = el.getContext("2d");
  const frames: { index: number; blob: Blob }[] = [];
  let index = 0;
  let busy = false;
  const capture = () => {
    if (busy || !ctx || v.paused) return;
    busy = true;
    const mine = index++;
    ctx.drawImage(v, 0, 0, el.width, el.height);
    el.toBlob(
      (blob) => {
        busy = false;
        if (!blob) return;
        frames.push({ index: mine, blob });
        if (frames.length > MAX_FRAMES) frames.shift();
      },
      "image/jpeg",
      0.68,
    );
  };
  const timer = setInterval(capture, INTERVAL);
  return {
    finish(): Clip | undefined {
      clearInterval(timer);
      return frames.length > 4 ? { w: el.width, h: el.height, images: frames.map((x) => x.blob) } : undefined;
    },
    cancel: () => clearInterval(timer),
  };
}

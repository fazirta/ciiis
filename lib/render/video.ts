import { photoPrompt, type Clip, type Design } from "../design";
import { C } from "../art/base";
import { smallLogo } from "../art/logo";
import { beepTone, shutterTone } from "../sound";
import { wait } from "../wait";
import {
  loadDesign,
  storyPlacement,
  paintWithShadow,
  paintBackground,
  splitPieces,
  type BackgroundId,
} from "./export";
import { canvas, fontFamilyOf, paint, type Ctx } from "./canvas";
import { cropArea, composeStrip, CENTERED } from "./strip";

const [WIDTH, HEIGHT, FPS, BITRATE] = [1080, 1920, 30, 7_000_000];
const [MAX_CLIP_FRAMES, CLIP_INTERVAL, FREEZE, NO_CLIP, OUTRO] = [12, 0.1, 0.8, 1.15, 2.6];
const CENTER_Y = 890;
const MARGIN = 0.16;

type View = { x: number; y: number; w: number; h: number; r: number };
type Segment = {
  start: number;
  shutter: number;
  end: number;
  clips: ImageBitmap[];
  mirror: boolean;
  view: View;
  edge: number;
  frozen: HTMLCanvasElement;
  prompt: string;
};
type Film = {
  duration: number;
  segments: Segment[];
  paint: (ctx: Ctx, t: number) => void;
  close: () => void;
};
export type VideoOptions = { background: BackgroundId; signal: AbortSignal; progress: (n: number) => void };

const bounce = (p: number) => 1 + 2.3 * (p - 1) ** 3 + 1.3 * (p - 1) ** 2;
const progress = (t: number, start: number, duration: number) =>
  Math.min(1, Math.max(0, (t - start) / duration));

const openClip = async (clip: Clip | undefined) =>
  clip ? Promise.all(clip.images.slice(-MAX_CLIP_FRAMES).map((blob) => createImageBitmap(blob))) : [];

function paintPrompt(ctx: Ctx, text: string, y: number, scale: number) {
  if (!text) return;
  ctx.save();
  let size = 68;
  const font = () => `900 ${size}px ${fontFamilyOf("Gabarito")}`;
  ctx.font = font();
  const fit = ctx.measureText(text).width;
  if (fit > 850) {
    size *= 850 / fit;
    ctx.font = font();
  }
  const w = ctx.measureText(text).width + 88;
  ctx.translate(WIDTH / 2, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = C.yellow;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -60, w, 120, 60);
  ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 4);
  ctx.restore();
}

async function prepareFilm(design: Design, background: BackgroundId): Promise<Film> {
  const content = await loadDesign(design, 1400);
  const [base, baseCtx] = canvas(WIDTH, HEIGHT);
  const { logo } = paintBackground(baseCtx, background, WIDTH, HEIGHT);
  const pos = storyPlacement(content.frame);
  const strip = await composeStrip(content, pos.scale);

  const segments: Segment[] = [];
  let t = 0;
  for (const piece of splitPieces(design, content, (h) => h * MARGIN)) {
    const source = design.photos[piece.photos[0]];
    const single = piece.photos.length === 1;
    const scale = Math.min(960 / piece.w, 1000 / piece.h);
    const [w, h] = [piece.w * scale, piece.h * scale];
    const frozen = await composeStrip(piece.content, scale);
    const clips = single ? await openClip(source.clip) : [];
    const shutter = t + clips.length * CLIP_INTERVAL;
    const end = shutter + (clips.length ? FREEZE : NO_CLIP);
    segments.push({
      start: t,
      shutter,
      end,
      clips,
      mirror: source.mirror,
      view: { x: (WIDTH - w) / 2, y: CENTER_Y - h / 2, w, h, r: piece.r * scale },
      edge: h * MARGIN,
      frozen,
      prompt: single ? photoPrompt(source) : "",
    });
    t = end;
  }

  const small = { w: 150, h: 112, gap: 18 };
  const rowWidth = segments.length * (small.w + small.gap) - small.gap;
  const paintRow = (ctx: Ctx, now: number) => {
    if (segments.length < 2) return;
    segments.forEach((segment, i) => {
      const x = (WIDTH - rowWidth) / 2 + i * (small.w + small.gap);
      const done = now >= segment.shutter;
      ctx.fillStyle = "rgba(20,20,20,.28)";
      ctx.fillRect(x, 1470, small.w, small.h);
      if (!done) return;
      const p = bounce(progress(now, segment.shutter, 0.3));
      const area = cropArea(segment.view.w, segment.view.h, small.w, small.h, CENTERED);
      const [w, h] = [small.w * p, small.h * p];
      ctx.drawImage(
        segment.frozen,
        segment.edge + area.x,
        segment.edge + area.y,
        area.w,
        area.h,
        x + (small.w - w) / 2,
        1470 + (small.h - h) / 2,
        w,
        h,
      );
    });
  };

  const paintSegment = (ctx: Ctx, segment: Segment, now: number) => {
    const view = segment.view;
    if (now < segment.shutter) {
      const image =
        segment.clips[Math.min(segment.clips.length - 1, Math.floor((now - segment.start) / CLIP_INTERVAL))];
      const a = cropArea(image.width, image.height, view.w, view.h, CENTERED);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(view.x, view.y, view.w, view.h, Math.min(view.r, view.w / 2, view.h / 2));
      ctx.clip();
      if (segment.mirror) {
        ctx.translate(WIDTH, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(image, a.x, a.y, a.w, a.h, view.x, view.y, view.w, view.h);
      ctx.restore();
    } else {
      ctx.drawImage(segment.frozen, view.x - segment.edge, view.y - segment.edge);
      const flash = 1 - progress(now, segment.shutter, 0.28);
      if (flash > 0) {
        ctx.save();
        ctx.globalAlpha = flash;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.roundRect(view.x, view.y, view.w, view.h, Math.min(view.r, view.w / 2, view.h / 2));
        ctx.fill();
        ctx.restore();
      }
    }
    paintPrompt(ctx, segment.prompt, view.y - 110, 0.7 + 0.3 * bounce(progress(now, segment.start, 0.26)));
  };

  const tilt = content.frame.w === 200 ? -2 : 0;
  return {
    duration: t + OUTRO,
    segments,
    paint: (ctx, now) => {
      ctx.drawImage(base, 0, 0);
      const segment = segments.find((x) => now < x.end);
      if (segment) {
        paintSegment(ctx, segment, now);
        paintRow(ctx, now);
        return;
      }
      const p = bounce(progress(now, t, 0.55));
      paintWithShadow(ctx, strip, pos.x, pos.y - (1 - p) * HEIGHT, pos.w, pos.h, tilt);
      if (design.watermark) paint(ctx, smallLogo(540, 1770, 84, logo));
    },
    close: () => segments.forEach((segment) => segment.clips.forEach((clip) => clip.close())),
  };
}

async function createAudio(film: Film) {
  if (typeof AudioEncoder === "undefined") return null;
  const ctx = new OfflineAudioContext(1, Math.ceil(film.duration * 48000), 48000);
  for (const segment of film.segments) {
    if (segment.clips.length) beepTone(ctx, segment.start + 0.02, 1180);
    shutterTone(ctx, segment.shutter);
  }
  return ctx.startRendering();
}

async function encode(film: Film, el: HTMLCanvasElement, ctx: Ctx, { signal, progress }: VideoOptions) {
  const m = await import("mediabunny");
  const codec = await m.getFirstEncodableVideoCodec(["avc", "hevc", "vp9", "av1"], {
    width: WIDTH,
    height: HEIGHT,
    quality: new m.Quality({ bitrate: BITRATE }),
  });
  if (!codec) return null;
  const output = new m.Output({
    format: new m.Mp4OutputFormat({ fastStart: "in-memory" }),
    target: new m.BufferTarget(),
  });
  const image = new m.CanvasSource(el, { codec, quality: new m.Quality({ bitrate: BITRATE }) });
  output.addVideoTrack(image, { frameRate: FPS });
  const audioBuffer = (await m.canEncodeAudio("aac", { numberOfChannels: 1, sampleRate: 48000 }))
    ? await createAudio(film)
    : null;
  const sound = audioBuffer
    ? new m.AudioBufferSource({ codec: "aac", quality: new m.Quality({ bitrate: 96_000 }) })
    : null;
  if (sound) output.addAudioTrack(sound);
  try {
    await output.start();
    if (sound && audioBuffer) await sound.add(audioBuffer);
    const count = Math.round(film.duration * FPS);
    for (let i = 0; i < count; i++) {
      signal.throwIfAborted();
      film.paint(ctx, i / FPS);
      await image.add(i / FPS, 1 / FPS);
      if (i % 6 === 0) progress(i / count);
    }
    await output.finalize();
  } catch (e) {
    await output.cancel().catch(() => {});
    throw e;
  }
  return new Blob([output.target.buffer!], { type: "video/mp4" });
}

async function recordLive(film: Film, el: HTMLCanvasElement, ctx: Ctx, { signal, progress }: VideoOptions) {
  const type = ["video/mp4", "video/webm"].find((x) => MediaRecorder.isTypeSupported(x));
  if (!type || !el.captureStream) throw new Error("Video recording is not supported");
  film.paint(ctx, 0);
  const recorder = new MediaRecorder(el.captureStream(FPS), { mimeType: type, videoBitsPerSecond: BITRATE });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);
  const end = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));
  recorder.start();
  const startedAt = performance.now();
  try {
    for (;;) {
      const t = (performance.now() - startedAt) / 1000;
      if (t >= film.duration) break;
      film.paint(ctx, t);
      progress(t / film.duration);
      await wait(1000 / FPS, signal);
    }
  } finally {
    recorder.stop();
  }
  await end;
  return new Blob(chunks, { type });
}

export async function renderVideo(design: Design, o: VideoOptions): Promise<Blob> {
  const film = await prepareFilm(design, o.background);
  const [el, ctx] = canvas(WIDTH, HEIGHT);
  try {
    const result = typeof VideoEncoder === "undefined" ? null : await encode(film, el, ctx, o);
    return result ?? (await recordLive(film, el, ctx, o));
  } finally {
    film.close();
  }
}

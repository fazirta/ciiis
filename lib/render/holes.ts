import type { Slot } from "../frames";

const MAX_SIDE = 420;
const THRESHOLD = 40;

type Box = { x0: number; y0: number; x1: number; y1: number; area: number; edge: boolean };

export function findHoles(alpha: Uint8ClampedArray, w: number, h: number): Box[] {
  const marks = new Uint8Array(w * h);
  const results: Box[] = [];
  const queue: number[] = [];
  for (let start = 0; start < w * h; start++) {
    if (marks[start] || alpha[start * 4 + 3] >= THRESHOLD) continue;
    const box: Box = { x0: w, y0: h, x1: 0, y1: 0, area: 0, edge: false };
    marks[start] = 1;
    queue.push(start);
    while (queue.length) {
      const i = queue.pop()!;
      const x = i % w;
      const y = (i - x) / w;
      box.area++;
      box.x0 = Math.min(box.x0, x);
      box.x1 = Math.max(box.x1, x);
      box.y0 = Math.min(box.y0, y);
      box.y1 = Math.max(box.y1, y);
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) box.edge = true;
      const neighbors = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w];
      for (const next of neighbors) {
        if (next < 0 || next >= w * h || marks[next] || alpha[next * 4 + 3] >= THRESHOLD) continue;
        marks[next] = 1;
        queue.push(next);
      }
    }
    results.push(box);
  }
  return results;
}

export function holesToSlots(holes: readonly Box[], w: number, h: number, width: number): Slot[] {
  const bigEnough = holes.filter((box) => box.area > w * h * 0.012);
  const inner = bigEnough.filter((box) => !box.edge);
  const used = (inner.length ? inner : bigEnough).sort((a, b) => b.area - a.area).slice(0, 6);
  const s = width / w;
  const slots = used.map((box) => ({
    x: Math.max(0, box.x0 - 1.5) * s,
    y: Math.max(0, box.y0 - 1.5) * s,
    w: (Math.min(w, box.x1 + 2.5) - Math.max(0, box.x0 - 1.5)) * s,
    h: (Math.min(h, box.y1 + 2.5) - Math.max(0, box.y0 - 1.5)) * s,
  }));
  slots.sort((a, b) =>
    Math.abs(a.y + a.h / 2 - b.y - b.h / 2) < Math.min(a.h, b.h) / 2 ? a.x - b.x : a.y - b.y,
  );
  return slots.map((x, photo) => ({ ...x, photo }));
}

export async function readOverlay(file: Blob) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const [w, h] = [Math.round(image.width * scale), Math.round(image.height * scale)];
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  const ctx = el.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, w, h);
  const width = image.width / image.height < 0.45 ? 200 : 400;
  const height = Math.round((width * image.height) / image.width);
  image.close();
  const slots = holesToSlots(findHoles(ctx.getImageData(0, 0, w, h).data, w, h), w, h, width);
  return { image: file, w: width, h: height, slots };
}

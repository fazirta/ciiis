import type { Photo } from "../design";
import { filterEngine, type Filter } from "./filters";
import { toBlob, canvas } from "./canvas";
import { CENTERED, type PreparedPhoto } from "./strip";

const MAX_SIDE = 1920;
const decoded = new Map<string, Promise<ImageBitmap>>();
const filtered = new Map<string, HTMLCanvasElement>();

export function decodePhoto(photo: Pick<Photo, "id" | "blob">) {
  let p = decoded.get(photo.id);
  if (!p) {
    p = createImageBitmap(photo.blob);
    decoded.set(photo.id, p);
    p.catch(() => decoded.delete(photo.id));
  }
  return p;
}

export function forgetPhoto(id: string) {
  decoded
    .get(id)
    ?.then((b) => b.close())
    .catch(() => {});
  decoded.delete(id);
  for (const k of filtered.keys()) if (k.startsWith(`${id}|`)) filtered.delete(k);
}

export function clearPhotoCache(except: readonly string[] = []) {
  for (const id of Array.from(decoded.keys())) if (!except.includes(id)) forgetPhoto(id);
}

export async function preparePhoto(
  photo: Photo,
  filter: Filter,
  strength: number,
  side: number,
): Promise<PreparedPhoto> {
  const base = { crop: photo.crop, mirror: photo.mirror };
  const key = `${photo.id}|${filter.id}|${strength}|${side}`;
  const existing = filtered.get(key);
  if (existing) return { image: existing, w: existing.width, h: existing.height, ...base };
  const b = await decodePhoto(photo);
  const scale = Math.min(1, side / Math.max(b.width, b.height));
  const [w, h] = [Math.round(b.width * scale), Math.round(b.height * scale)];
  const [el, ctx] = canvas(w, h);
  const engine = filter.recipe ? filterEngine() : null;
  ctx.drawImage(engine ? engine.apply(b, w, h, filter, strength) : b, 0, 0, w, h);
  const cached = Array.from(filtered.keys()).filter((k) => k.startsWith(`${photo.id}|`));
  if (cached.length > 3) filtered.delete(cached[0]);
  filtered.set(key, el);
  return { image: el, w, h, ...base };
}

export async function createPhoto(
  source: CanvasImageSource,
  w: number,
  h: number,
  mirror: boolean,
  scene: Photo["scene"],
): Promise<Photo> {
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h));
  const [el, ctx] = canvas(w * scale, h * scale);
  ctx.drawImage(source, 0, 0, el.width, el.height);
  const blob = await toBlob(el, "image/jpeg", 0.92);
  return { id: crypto.randomUUID(), blob, w: el.width, h: el.height, mirror, crop: CENTERED, scene };
}

export async function photoFromFile(file: Blob, scene: Photo["scene"]) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return await createPhoto(image, image.naturalWidth, image.naturalHeight, false, scene);
  } finally {
    URL.revokeObjectURL(url);
  }
}

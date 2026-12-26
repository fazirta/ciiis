import type { DuoThemeId } from "./themes";
import { request, upload } from "./request";
import { toBlob, canvas } from "./render/canvas";
import { decodePhoto } from "./render/photo";
import type { Photo } from "./design";
import { accessTokenFrom, unpack, pack, newKey } from "./crypto";
import type { UploadTarget } from "./server/store";

export type Part = { name: string; photos: Photo[] };
export type Duo = {
  expiresAt: number;
  duoTheme: DuoThemeId | null;
  a: Part | null;
  b: Part | null;
};
type PartHeader = {
  v: 1;
  name: string;
  duoTheme: DuoThemeId;
  photos: Pick<Photo, "w" | "h" | "mirror" | "crop">[];
};

const MAX_SIDE = 1280;

async function shrink(photo: Photo): Promise<Photo> {
  const image = await decodePhoto(photo);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const [el, ctx] = canvas(image.width * scale, image.height * scale);
  ctx.drawImage(image, 0, 0, el.width, el.height);
  return { ...photo, blob: await toBlob(el, "image/jpeg", 0.86), w: el.width, h: el.height };
}

async function sealPart(key: string, duoTheme: DuoThemeId, { name, photos }: Part) {
  const shrunk = await Promise.all(photos.map(shrink));
  const header: PartHeader = {
    v: 1,
    name,
    duoTheme,
    photos: shrunk.map(({ w, h, mirror, crop }) => ({ w, h, mirror, crop })),
  };
  return pack(
    key,
    header,
    shrunk.map((photo) => photo.blob),
  );
}

async function fetchPart(url: string, key: string, side: 0 | 1) {
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error("Packet download failed");
  const { header, files } = await unpack<PartHeader>(key, await r.arrayBuffer());
  const photos = header.photos.map((photo, i): Photo => ({
    ...photo,
    id: crypto.randomUUID(),
    blob: files[i],
    scene: { duoTheme: header.duoTheme, side, i },
  }));
  return { duoTheme: header.duoTheme, part: { name: header.name, photos } };
}

export async function createDuo(duoTheme: DuoThemeId, part: Part, progress: (n: number) => void) {
  const key = newKey();
  const sealed = await sealPart(key, duoTheme, part);
  const r = await request<{ code: string; expiresAt: number; upload: UploadTarget }>("POST", "/api/duos", {
    body: { accessToken: await accessTokenFrom(key), size: sealed.size },
  });
  await upload(r.upload, sealed, progress);
  return { code: r.code, key, expiresAt: r.expiresAt };
}

const headers = async (key: string) => ({ "x-access-token": await accessTokenFrom(key) });
type DuoStatus = { expiresAt: number; a: string | null; b: string | null };

export const checkDuo = async (code: string, key: string) =>
  request<DuoStatus>("GET", `/api/duos/${code}`, { headers: await headers(key) });

export async function fetchDuo(code: string, key: string): Promise<Duo> {
  const r = await checkDuo(code, key);
  const [a, b] = await Promise.all([
    r.a ? fetchPart(r.a, key, 0) : null,
    r.b ? fetchPart(r.b, key, 1) : null,
  ]);
  return {
    expiresAt: r.expiresAt,
    duoTheme: (a ?? b)?.duoTheme ?? null,
    a: a?.part ?? null,
    b: b?.part ?? null,
  };
}

export async function replyToDuo(
  code: string,
  key: string,
  duoTheme: DuoThemeId,
  part: Part,
  progress: (n: number) => void,
) {
  const sealed = await sealPart(key, duoTheme, part);
  const r = await request<{ upload: UploadTarget }>("POST", `/api/duos/${code}`, {
    body: { size: sealed.size },
    headers: await headers(key),
  });
  await upload(r.upload, sealed, progress);
}

export const deleteDuo = async (code: string, key: string) =>
  request("DELETE", `/api/duos/${code}`, { headers: await headers(key) });

export const interleave = (a: readonly Photo[], b: readonly Photo[]) =>
  a.flatMap((photo, i) => (b[i] ? [photo, b[i]] : [photo]));

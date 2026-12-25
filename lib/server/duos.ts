import { z } from "zod";
import { requireStore, HttpError } from "./api";
import { randomCode, safeEqual, hash } from "./secret";

export const DUO_LIFETIME = 24 * 3600 * 1000;
const MAX_PACKET = 8 * 1024 * 1024;
const CODE_PATTERN = /^[a-z2-9]{10}$/;
const OCTET_STREAM = "application/octet-stream";

const Info = z.object({ hash: z.string(), createdAt: z.number(), expiresAt: z.number() });
export const AccessToken = z.string().regex(/^[\w-]{43}$/);
export const Size = z.number().int().min(200).max(MAX_PACKET);

const GONE = "Link ini udah nggak berlaku. Foto otomatis dihapus setelah 24 jam.";

async function sweepLocal() {
  if (process.env.R2_BUCKET) return;
  const store = requireStore();
  const stale = (await store.list("duos/")).filter((file) => file.modifiedAt < Date.now() - DUO_LIFETIME);
  await store.remove(stale.map((file) => file.key));
}

export async function createDuo(accessToken: string, size: number) {
  const store = requireStore();
  await sweepLocal();
  const code = randomCode(10);
  const createdAt = Date.now();
  const expiresAt = createdAt + DUO_LIFETIME;
  await store.put(
    `duos/${code}/info.json`,
    JSON.stringify({ hash: hash(accessToken), createdAt, expiresAt }),
    "application/json",
  );
  return { code, expiresAt, upload: await store.uploadUrl(`duos/${code}/a`, OCTET_STREAM, size) };
}

export async function openDuo(code: string, accessToken: string | null) {
  const store = requireStore();
  if (!CODE_PATTERN.test(code)) throw new HttpError(404, GONE);
  const text = await store.read(`duos/${code}/info.json`);
  if (!text) throw new HttpError(404, GONE);
  const info = Info.parse(JSON.parse(text));
  if (info.expiresAt < Date.now()) {
    await deleteDuo(code);
    throw new HttpError(410, GONE);
  }
  if (!accessToken || !safeEqual(hash(accessToken), info.hash))
    throw new HttpError(403, "Linknya nggak lengkap.");
  return info;
}

export async function duoFiles(code: string) {
  const store = requireStore();
  const existing = new Set((await store.list(`duos/${code}/`)).map((file) => file.key.slice(-2)));
  const url = (x: "a" | "b") => (existing.has(`/${x}`) ? store.downloadUrl(`duos/${code}/${x}`) : null);
  return { a: await url("a"), b: await url("b") };
}

export const replyUpload = (code: string, size: number) =>
  requireStore().uploadUrl(`duos/${code}/b`, OCTET_STREAM, size);

export async function deleteDuo(code: string) {
  const store = requireStore();
  await store.remove((await store.list(`duos/${code}/`)).map((file) => file.key));
}

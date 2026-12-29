import { io } from "next/cache";
import { z } from "zod";
import { EVENT_DAYS, MAX_STRIPS, MAX_NOTE, type AlbumUpdate, type EventInfo } from "../event";
import { FRAME_LIST, type FrameId } from "../frames";
import { requireStore, HttpError } from "./api";
import { sign, randomCode, safeEqual, hash } from "./secret";

const MAX_STORED_BYTES = 8e9;
const ID_PATTERN = /^[a-z2-9]{8}$/;
const STRIP_PATTERN = /^[a-z0-9]{17}$/;
const JPEG = "image/jpeg";
const DAY = 24 * 3600 * 1000;

const text = (max: number) =>
  z
    .string()
    .max(max * 4)
    .transform((s) =>
      Array.from(s)
        .slice(0, max)
        .join("")
        .replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === "\u200d" ? c : " "))
        .replace(/\s+/g, " ")
        .trim()
        .toWellFormed(),
    );
const frameId = z.enum(FRAME_LIST.map((f) => f.id) as [FrameId, ...FrameId[]]);

export const EventDraft = z.object({
  name: text(40).pipe(z.string().min(1)),
  details: text(60),
  frame: frameId,
  color: text(20),
  texts: z.record(z.string().max(20), text(60)).refine((x) => Object.keys(x).length <= 12),
});
export const EventPatch = EventDraft.extend({ isOpen: z.boolean(), guestAlbum: z.boolean() }).partial();
export const StripUpload = z.object({
  full: z.number().int().min(1000).max(2_500_000),
  thumb: z.number().int().min(500).max(400_000),
});
export const StripSubmission = z.object({
  name: text(30),
  note: text(MAX_NOTE),
  w: z.number().int().min(50).max(5000),
  h: z.number().int().min(50).max(5000),
});

type StoredEvent = EventInfo & { hash: string };
const infoKey = (id: string) => `events/${id}/info.json`;
const publicInfo = ({ hash: _, ...event }: StoredEvent): EventInfo => event;

async function sweepLocal() {
  if (process.env.R2_BUCKET) return;
  const store = requireStore();
  const stale = (await store.list("events/")).filter(
    (file) => file.modifiedAt < Date.now() - EVENT_DAYS * DAY,
  );
  await store.remove(stale.map((file) => file.key));
}

export async function createEvent(draft: z.infer<typeof EventDraft>) {
  const store = requireStore();
  await sweepLocal();
  const storedBytes = (await store.list("events/")).reduce((sum, file) => sum + file.size, 0);
  if (storedBytes >= MAX_STORED_BYTES)
    throw new HttpError(503, "Penyimpanan lagi penuh. Coba bikin acara beberapa hari lagi ya.");
  const id = randomCode(8);
  const key = randomCode(24);
  const createdAt = Date.now();
  const expiresAt = createdAt + EVENT_DAYS * DAY;
  const event: StoredEvent = {
    id,
    ...draft,
    isOpen: true,
    guestAlbum: true,
    createdAt,
    expiresAt,
    hash: hash(key),
  };
  await store.put(infoKey(id), JSON.stringify(event), "application/json");
  return { event: publicInfo(event), key };
}

async function load(id: string): Promise<StoredEvent | null> {
  if (!ID_PATTERN.test(id)) return null;
  const raw = await requireStore().read(infoKey(id));
  if (!raw) return null;
  const event = JSON.parse(raw) as StoredEvent;
  return event.expiresAt > Date.now() ? event : null;
}
const requireEvent = async (id: string) => {
  const event = await load(id);
  if (!event) throw new HttpError(404, "Acara nggak ditemukan. Mungkin udah lewat 30 hari.");
  return event;
};
const isHost = (event: StoredEvent, key: string | null) => !!key && safeEqual(hash(key), event.hash);

export async function readEvent(id: string): Promise<EventInfo | null> {
  await io();
  const event = await load(id);
  return event && publicInfo(event);
}
export async function eventForHost(id: string, key: string | null) {
  const event = await requireEvent(id);
  if (!isHost(event, key)) throw new HttpError(403, "Link adminnya salah.");
  return event;
}

export async function updateEvent(id: string, key: string | null, patch: z.infer<typeof EventPatch>) {
  const event = { ...(await eventForHost(id, key)), ...patch };
  await requireStore().put(infoKey(id), JSON.stringify(event), "application/json");
  return publicInfo(event);
}

export async function deleteEvent(id: string, key: string | null) {
  await eventForHost(id, key);
  const store = requireStore();
  await store.remove((await store.list(`events/${id}/`)).map((file) => file.key));
}

type StripData = z.infer<typeof StripSubmission> & { hidden?: 1 };
const encode = (data: StripData) => Buffer.from(JSON.stringify(data)).toString("base64url");
const parseRecord = (key: string) => {
  const [id, data] = key.slice(key.lastIndexOf("/") + 1).split("~");
  return { key, id, data: JSON.parse(Buffer.from(data, "base64url").toString()) as StripData };
};
const timeOf = (id: string) => parseInt(id.slice(0, 9), 36);
const guestKey = (event: string, strip: string) => sign("guest", event, strip);

async function stripRecords(event: string, strip = "") {
  return (await requireStore().list(`events/${event}/records/${strip}`)).map((file) => parseRecord(file.key));
}

export const screenKey = (id: string) => sign("screen", id);

const ownStrips = (event: string, sent: string | null) =>
  new Set(
    (sent ?? "")
      .split(",", 60)
      .map((pair) => pair.split("."))
      .filter(([strip, key]) => key && safeEqual(key, guestKey(event, strip)))
      .map(([strip]) => strip),
  );

export async function listStrips(
  id: string,
  key: string | null,
  sent: string | null = null,
  seen: string | null = null,
): Promise<AlbumUpdate> {
  const event = await requireEvent(id);
  const host = isHost(event, key);
  const canBrowse = host || event.guestAlbum || (!!key && safeEqual(key, screenKey(id)));
  const own = ownStrips(id, sent);
  if (!canBrowse && !own.size) throw new HttpError(403, "Album ini cuma bisa dilihat yang punya acara.");
  const store = requireStore();
  const all = (await stripRecords(id)).filter(
    (record) => host || own.has(record.id) || (canBrowse && !record.data.hidden),
  );
  const linkHour = new Date().toISOString().slice(0, 13);
  const version = hash([linkHour, ...all.map((record) => record.key)].join());
  if (version === seen) return { version };
  const strips = await Promise.all(
    all.map(async ({ id: strip, data }) => ({
      id: strip,
      time: timeOf(strip),
      ...data,
      hidden: host && !!data.hidden,
      thumb: await store.downloadUrl(`events/${id}/thumb/${strip}.jpg`),
      full: await store.downloadUrl(`events/${id}/full/${strip}.jpg`),
    })),
  );
  return { version, strips: strips.sort((a, b) => b.time - a.time) };
}

const albumFull = () => new HttpError(409, `Albumnya udah penuh (maksimal ${MAX_STRIPS} strip).`);

export async function issueStripUpload(id: string, size: z.infer<typeof StripUpload>) {
  const event = await requireEvent(id);
  if (!event.isOpen) throw new HttpError(403, "Album ini udah ditutup sama yang punya acara.");
  const store = requireStore();
  if ((await store.list(`events/${id}/full/`)).length >= MAX_STRIPS) throw albumFull();
  const strip = Date.now().toString(36).padStart(9, "0") + randomCode(8);
  return {
    strip,
    key: guestKey(id, strip),
    full: await store.uploadUrl(`events/${id}/full/${strip}.jpg`, JPEG, size.full),
    thumb: await store.uploadUrl(`events/${id}/thumb/${strip}.jpg`, JPEG, size.thumb),
  };
}

const assertStripId = (strip: string) => {
  if (!STRIP_PATTERN.test(strip)) throw new HttpError(404, "Foto nggak ditemukan.");
};

export async function recordStrip(
  id: string,
  strip: string,
  key: string | null,
  data: z.infer<typeof StripSubmission>,
) {
  await requireEvent(id);
  assertStripId(strip);
  if (!key || !safeEqual(key, guestKey(id, strip)))
    throw new HttpError(403, "Foto gagal dikirim. Coba lagi.");
  const store = requireStore();
  const [full, thumb] = await Promise.all([
    store.list(`events/${id}/full/${strip}.jpg`),
    store.list(`events/${id}/thumb/${strip}.jpg`),
  ]);
  if (!full.length || !thumb.length) throw new HttpError(409, "Foto belum masuk. Coba kirim lagi.");
  const records = await stripRecords(id);
  if (records.some((record) => record.id === strip)) return;
  if (records.length >= MAX_STRIPS) throw albumFull();
  await store.put(`events/${id}/records/${strip}~${encode(data)}`, "1", "text/plain");
}

export async function setStripHidden(id: string, strip: string, key: string | null, hidden: boolean) {
  await eventForHost(id, key);
  assertStripId(strip);
  const store = requireStore();
  for (const record of await stripRecords(id, strip)) {
    const { hidden: _, ...data } = record.data;
    const next = `events/${id}/records/${strip}~${encode(hidden ? { ...data, hidden: 1 } : data)}`;
    if (next === record.key) continue;
    await store.put(next, "1", "text/plain");
    await store.remove([record.key]);
  }
}

export async function deleteStrip(id: string, strip: string, key: string | null) {
  const event = await requireEvent(id);
  assertStripId(strip);
  const allowed = isHost(event, key) || (!!key && safeEqual(key, guestKey(id, strip)));
  if (!allowed) throw new HttpError(403, "Kamu nggak bisa hapus foto ini.");
  const records = await stripRecords(id, strip);
  await requireStore().remove([
    ...records.map((record) => record.key),
    `events/${id}/full/${strip}.jpg`,
    `events/${id}/thumb/${strip}.jpg`,
  ]);
}

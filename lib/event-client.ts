import type { AlbumUpdate, EventInfo, EventDraft, EventStrip } from "./event";
import { request, upload } from "./request";
import { toBlob } from "./render/canvas";
import { renderPreview } from "./render/export";
import { drawFrame, type Design } from "./design";
import type { UploadTarget } from "./server/store";

const withKey = (key?: string) => (key ? { headers: { "x-key": key } } : {});

export const createEvent = (draft: EventDraft) =>
  request<{ event: EventInfo; key: string }>("POST", "/api/events", { body: draft });
export const fetchEvent = (id: string, key: string) =>
  request<{ event: EventInfo; screen: string }>("GET", `/api/events/${id}`, withKey(key));
export const updateEvent = (
  id: string,
  key: string,
  patch: Partial<EventDraft & Pick<EventInfo, "isOpen" | "guestAlbum">>,
) => request<EventInfo>("PATCH", `/api/events/${id}`, { body: patch, ...withKey(key) });
export const deleteEvent = (id: string, key: string) => request("DELETE", `/api/events/${id}`, withKey(key));

export const fetchAlbum = (id: string, key: string | undefined, seen: string) => {
  const sent = mySent(id).map(({ strip, key }) => `${strip}.${key}`);
  return request<AlbumUpdate>("GET", `/api/events/${id}/strips`, {
    headers: { "x-version": seen, ...(key ? { "x-key": key } : { "x-sent": sent.join() }) },
  });
};
export const setStripHidden = (id: string, strip: string, key: string, hidden: boolean) =>
  request("PATCH", `/api/events/${id}/strips/${strip}`, { body: { hidden }, ...withKey(key) });
export const deleteStrip = (id: string, strip: string, key: string) =>
  request("DELETE", `/api/events/${id}/strips/${strip}`, withKey(key));

const jpeg = async (design: Design, longSide: number, quality: number) => {
  const art = drawFrame(design);
  const width = Math.round((art.w * longSide) / Math.max(art.w, art.h));
  return toBlob(await renderPreview(design, 1600, width), "image/jpeg", quality);
};

type UploadTicket = { strip: string; key: string; full: UploadTarget; thumb: UploadTarget };
export async function sendStrip(
  id: string,
  design: Design,
  message: { name: string; note: string },
  progress: (n: number) => void,
) {
  const [full, thumb] = [await jpeg(design, 2400, 0.86), await jpeg(design, 660, 0.8)];
  const ticket = await request<UploadTicket>("POST", `/api/events/${id}/strips`, {
    body: { full: full.size, thumb: thumb.size },
  });
  await upload(ticket.thumb, thumb);
  await upload(ticket.full, full, progress);
  const art = drawFrame(design);
  await request("PUT", `/api/events/${id}/strips/${ticket.strip}`, {
    body: { ...message, w: Math.round(art.w), h: Math.round(art.h) },
    ...withKey(ticket.key),
  });
  rememberSent({ event: id, strip: ticket.strip, key: ticket.key });
  return ticket.strip;
}

export type SentStrip = { event: string; strip: string; key: string };
const STORAGE_KEY = "ciiis-sent";
const readSent = (): SentStrip[] => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as SentStrip[];
  } catch {
    return [];
  }
};
const writeSent = (sent: SentStrip[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sent.slice(-60)));
  } catch {}
};
const rememberSent = (sent: SentStrip) => writeSent([...readSent(), sent]);
export const mySent = (event: string) => readSent().filter((sent) => sent.event === event);
export async function withdrawSent(sent: SentStrip) {
  await deleteStrip(sent.event, sent.strip, sent.key);
  writeSent(readSent().filter((x) => x.strip !== sent.strip));
}

const sanitize = (s: string) => s.replace(/[^\p{L}\p{N} _-]/gu, "").trim();
export const fileName = (s: Pick<EventStrip, "name" | "time">) =>
  [
    new Date(s.time).toLocaleString("sv-SE").slice(0, 16).replace(" ", "_").replace(":", "."),
    sanitize(s.name),
  ]
    .filter(Boolean)
    .join(" ");

export async function fetchImage(s: EventStrip) {
  const r = await fetch(s.full, { cache: "no-store" });
  if (!r.ok) throw new Error("Image download failed");
  return new File([await r.blob()], `${fileName(s)}.jpg`, { type: "image/jpeg" });
}

export async function downloadAll(strips: readonly EventStrip[], progress: (n: number) => void) {
  const { downloadZip } = await import("client-zip");
  const notes = strips
    .filter((s) => s.note)
    .map((s) => `${s.name || "Tanpa nama"}\n${s.note}\n`)
    .join("\n");
  async function* files() {
    for (const [i, s] of strips.entries()) {
      const f = await fetchImage(s);
      yield { name: `${String(strips.length - i).padStart(3, "0")} ${f.name}`, input: f };
      progress((i + 1) / strips.length);
    }
    if (notes) yield { name: "ucapan.txt", input: notes };
  }
  return downloadZip(files()).blob();
}

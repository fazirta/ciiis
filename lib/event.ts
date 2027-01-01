import { FRAMES, type FrameId, type FrameColor } from "./frames";

export const MAX_STRIPS = 200;
export const MAX_NOTE = 140;
export const EVENT_DAYS = 30;

export type EventInfo = {
  id: string;
  name: string;
  details: string;
  frame: FrameId;
  color: string;
  texts: Record<string, string>;
  isOpen: boolean;
  guestAlbum: boolean;
  createdAt: number;
  expiresAt: number;
};
export type EventDraft = Pick<EventInfo, "name" | "details" | "frame" | "color" | "texts">;

export type EventStrip = {
  id: string;
  time: number;
  name: string;
  note: string;
  w: number;
  h: number;
  hidden: boolean;
  thumb: string;
  full: string;
};
export type AlbumUpdate = { version: string; strips?: EventStrip[] };

type FieldMap = { name?: string; details?: string };
const EVENT_FIELDS = {
  hajatan: { name: "name", details: "time" },
  bunga: { name: "ribbon" },
  kalender: { name: "shop", details: "slogan" },
  ultah: { name: "name" },
  wisuda: { name: "name" },
  bukber: { name: "footer1", details: "footer2" },
  lebaran: { name: "family" },
  halalbihalal: { name: "family", details: "year" },
  merdeka: { name: "winner" },
  imlek: { name: "bottom" },
  polos: { name: "bottom" },
  konser: { name: "title" },
  koran: { name: "content" },
  spanduk: { name: "branch" },
  struk: { name: "cashier" },
  kaleng: { name: "content" },
  mudik: { name: "to" },
  rapor: { name: "note" },
  pasfoto: { name: "bottom" },
} as const satisfies Partial<Record<FrameId, FieldMap>>;

export const EVENT_FRAMES = Object.keys(EVENT_FIELDS) as (keyof typeof EVENT_FIELDS)[];

export function textsFromEvent(id: FrameId, name: string, details: string): Record<string, string> {
  const fields: FieldMap = id in EVENT_FIELDS ? EVENT_FIELDS[id as keyof typeof EVENT_FIELDS] : {};
  const result: Record<string, string> = {};
  for (const f of FRAMES[id].fields) {
    const value = f.id === fields.name ? name : f.id === fields.details ? details : "";
    if (!value.trim()) continue;
    result[f.id] = (f.initial === f.initial.toUpperCase() ? value.toUpperCase() : value).slice(0, f.max);
  }
  return result;
}

export function eventColor(event: Pick<EventInfo, "frame" | "color">): FrameColor {
  const f = FRAMES[event.frame];
  return f.colors.find((color) => color.id === event.color) ?? f.colors[0];
}

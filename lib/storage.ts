import { clear, createStore, del, entries, get, set, type UseStore } from "idb-keyval";
import type { CustomFrame } from "./custom-frame";
import type { Design } from "./design";

const stores = new Map<string, UseStore>();
const open = (name: string) => {
  let s = stores.get(name);
  if (!s) {
    s = createStore(`ciiis-${name}`, name);
    stores.set(name, s);
  }
  return s;
};
const attempt = async <T>(f: () => Promise<T>, fallback: T): Promise<T> => {
  try {
    return await f();
  } catch {
    return fallback;
  }
};

export type SavedSession = { id: string; createdAt: number; design: Design };
export const loadSession = () => attempt(() => get<SavedSession>("last", open("session")), undefined);
export const saveSession = (s: SavedSession) =>
  attempt(() => set("last", s, open("session")).then(() => true), false);
export const clearSession = () => attempt(() => del("last", open("session")), undefined);

export type HistoryItem = { id: string; createdAt: number; title: string; image: Blob; w: number; h: number };
const MAX_HISTORY_ITEMS = 40;

export async function saveHistory(item: HistoryItem, design: Design) {
  return attempt(async () => {
    await set(item.id, design, open("history-designs"));
    await set(item.id, item, open("history"));
    const all = await listHistory();
    await Promise.all(all.slice(MAX_HISTORY_ITEMS).map((x) => deleteHistory(x.id)));
    navigator.storage?.persist?.().catch(() => {});
    return true;
  }, false);
}
export const listHistory = () =>
  attempt(
    async () =>
      (await entries<string, HistoryItem>(open("history")))
        .map(([, v]) => v)
        .sort((a, b) => b.createdAt - a.createdAt),
    [] as HistoryItem[],
  );
export const loadHistory = (id: string) => attempt(() => get<Design>(id, open("history-designs")), undefined);
export const deleteHistory = (id: string) =>
  attempt(async () => {
    await Promise.all([del(id, open("history")), del(id, open("history-designs"))]);
  }, undefined);
export const clearHistory = () =>
  attempt(async () => {
    await Promise.all([clear(open("history")), clear(open("history-designs"))]);
  }, undefined);

export const listCustomFrames = () =>
  attempt(
    async () =>
      (await entries<string, CustomFrame>(open("frames")))
        .map(([, v]) => v)
        .sort((a, b) => b.createdAt - a.createdAt),
    [] as CustomFrame[],
  );
export const saveCustomFrame = (frame: CustomFrame) =>
  attempt(() => set(frame.id, frame, open("frames")).then(() => true), false);
export const deleteCustomFrame = (id: string) => attempt(() => del(id, open("frames")), undefined);

export type SavedLink = {
  key: string;
  kind: "duo" | "event";
  name: string;
  url: string;
  createdAt: number;
  expiresAt: number;
};
export const saveLink = (link: SavedLink) =>
  attempt(() => set(link.key, link, open("links")).then(() => true), false);
export const listLinks = () =>
  attempt(async () => {
    const all = (await entries<string, SavedLink>(open("links"))).map(([, v]) => v);
    const stale = all.filter((link) => link.expiresAt < Date.now());
    await Promise.all(stale.map((link) => del(link.key, open("links"))));
    return all.filter((link) => link.expiresAt >= Date.now()).sort((a, b) => b.createdAt - a.createdAt);
  }, [] as SavedLink[]);
export const deleteLink = (key: string) => attempt(() => del(key, open("links")), undefined);

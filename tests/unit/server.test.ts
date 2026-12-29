import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import { z } from "zod";

const folder = mkdtempSync(join(tmpdir(), "ciiis-"));
let duos: typeof import("@/lib/server/duos");
let events: typeof import("@/lib/server/events");
let files: typeof import("@/lib/server/store-local");

beforeAll(async () => {
  vi.stubEnv("SIGNING_SECRET", "test-secret");
  vi.stubEnv("R2_BUCKET", "");
  vi.spyOn(process, "cwd").mockReturnValue(folder);
  duos = await import("@/lib/server/duos");
  events = await import("@/lib/server/events");
  files = await import("@/lib/server/store-local");
});
afterAll(() => {
  vi.useRealTimers();
  rmSync(folder, { recursive: true, force: true });
});

const reject = (status: number) => expect.objectContaining({ status });
const fillFile = (key: string) => files.writeStoredFile(key, new Uint8Array([1, 2, 3]));

test("only reads JSON requests", async () => {
  const { parseBody } = await import("@/lib/server/api");
  const post = (type: string) =>
    new Request("http://x", { method: "POST", body: "{}", headers: { "content-type": type } });
  await expect(parseBody(post("text/plain"), z.object({}))).rejects.toEqual(reject(415));
  await expect(parseBody(post("application/json"), z.object({}))).resolves.toEqual({});
});

describe("local upload links", () => {
  const query = (url: string) => new URL(url, "http://x").searchParams;

  test("only work for the signed file and size", async () => {
    const q = query((await files.localStore.uploadUrl("duos/abc/a", "image/jpeg", 500)).url);
    expect(files.verifyUrl("PUT", "duos/abc/a", q)).toBe(true);
    expect(files.verifyUrl("GET", "duos/abc/a", q)).toBe(false);
    expect(files.verifyUrl("PUT", "duos/abc/b", q)).toBe(false);
    q.set("size", "999999");
    expect(files.verifyUrl("PUT", "duos/abc/a", q)).toBe(false);
  });

  test("expire", async () => {
    vi.useFakeTimers();
    const q = query((await files.localStore.uploadUrl("duos/abc/a", "image/jpeg", 500)).url);
    vi.advanceTimersByTime(601_000);
    expect(files.verifyUrl("PUT", "duos/abc/a", q)).toBe(false);
    vi.useRealTimers();
  });

  test("cannot leave the folder", async () => {
    await expect(fillFile("duos/../../outside")).rejects.toThrow();
    await expect(fillFile("/etc/passwd")).rejects.toThrow();
  });
});

describe("duos", () => {
  const accessToken = "a".repeat(43);

  test("only opens for people with the link", async () => {
    const { code } = await duos.createDuo(accessToken, 500);
    await expect(duos.openDuo(code, accessToken)).resolves.toBeTruthy();
    await expect(duos.openDuo(code, "b".repeat(43))).rejects.toEqual(reject(403));
    await expect(duos.openDuo(code, null)).rejects.toEqual(reject(403));
    await expect(duos.openDuo("zzzzzzzzzz", accessToken)).rejects.toEqual(reject(404));
  });

  test("photos show up once sent and disappear once deleted", async () => {
    const { code } = await duos.createDuo(accessToken, 500);
    expect(await duos.duoFiles(code)).toEqual({ a: null, b: null });
    await fillFile(`duos/${code}/a`);
    expect(await duos.duoFiles(code)).toEqual({ a: expect.stringContaining(code), b: null });
    await duos.deleteDuo(code);
    expect(await files.localStore.list(`duos/${code}/`)).toEqual([]);
    await expect(duos.openDuo(code, accessToken)).rejects.toEqual(reject(404));
  });

  test("closes after 24 hours", async () => {
    const { code, expiresAt } = await duos.createDuo(accessToken, 500);
    vi.useFakeTimers({ now: expiresAt + 1000 });
    await expect(duos.openDuo(code, accessToken)).rejects.toEqual(reject(410));
    vi.useRealTimers();
    expect(await files.localStore.list(`duos/${code}/`)).toEqual([]);
  });
});

describe("events", () => {
  const draft = {
    name: "Rani & Dimas",
    details: "Solo",
    frame: "hajatan",
    color: "ivory",
    texts: {},
  } as const;
  const submission = { name: "Bude", note: "Samawa 🎉", w: 200, h: 600 };

  async function addStrip(id: string, data = submission) {
    const ticket = await events.issueStripUpload(id, { full: 1000, thumb: 500 });
    await fillFile(`events/${id}/full/${ticket.strip}.jpg`);
    await fillFile(`events/${id}/thumb/${ticket.strip}.jpg`);
    await events.recordStrip(id, ticket.strip, ticket.key, data);
    return ticket;
  }
  const stripsFor = async (...args: Parameters<typeof events.listStrips>) =>
    (await events.listStrips(...args)).strips!;

  test("stops taking new events once storage is nearly full", async () => {
    const list = vi.spyOn(files.localStore, "list");
    list.mockResolvedValue([{ key: "events/x/full/1.jpg", size: 8e9, modifiedAt: Date.now() }]);
    await expect(events.createEvent(draft)).rejects.toEqual(reject(503));
    list.mockRestore();
    await expect(events.createEvent(draft)).resolves.toBeTruthy();
  });

  test("guest strips land in the album, newest first", async () => {
    const { event } = await events.createEvent(draft);
    await addStrip(event.id, { ...submission, name: "First" });
    await addStrip(event.id, { ...submission, name: "Second" });
    const album = await stripsFor(event.id, null);
    expect(album.map((s) => s.name).sort()).toEqual(["First", "Second"]);
    expect(album[0].time).toBeGreaterThanOrEqual(album[1].time);
    expect(album[0].note).toBe("Samawa 🎉");
  });

  test("the album is only sent again when it changes or its links get old", async () => {
    vi.useFakeTimers({ now: Date.UTC(2026, 11, 29, 10, 5) });
    const { event } = await events.createEvent(draft);
    await addStrip(event.id);
    const { version } = await events.listStrips(event.id, null);
    const update = () => events.listStrips(event.id, null, null, version);
    expect(await update()).toEqual({ version });
    vi.setSystemTime(Date.UTC(2026, 11, 29, 11, 0));
    expect((await update()).strips).toHaveLength(1);
    vi.setSystemTime(Date.UTC(2026, 11, 29, 10, 6));
    await addStrip(event.id);
    expect((await update()).strips).toHaveLength(2);
    vi.useRealTimers();
  });

  test("a strip is recorded once its photo has arrived and the key matches", async () => {
    const { event } = await events.createEvent(draft);
    const ticket = await events.issueStripUpload(event.id, { full: 1000, thumb: 500 });
    await expect(events.recordStrip(event.id, ticket.strip, ticket.key, submission)).rejects.toEqual(
      reject(409),
    );
    await expect(events.recordStrip(event.id, ticket.strip, "wrong", submission)).rejects.toEqual(
      reject(403),
    );
  });

  test("hidden strips are only visible to the host", async () => {
    const { event, key } = await events.createEvent(draft);
    const { strip } = await addStrip(event.id);
    await expect(events.setStripHidden(event.id, strip, null, true)).rejects.toEqual(reject(403));
    await events.setStripHidden(event.id, strip, key, true);
    expect(await stripsFor(event.id, null)).toEqual([]);
    expect(await stripsFor(event.id, key)).toMatchObject([{ id: strip, hidden: true }]);
    await events.setStripHidden(event.id, strip, key, false);
    expect(await stripsFor(event.id, null)).toHaveLength(1);
  });

  test("a guest cannot bring back a hidden strip by sending it again", async () => {
    const { event, key } = await events.createEvent(draft);
    const { strip, key: guestKey } = await addStrip(event.id);
    await events.setStripHidden(event.id, strip, key, true);
    await events.recordStrip(event.id, strip, guestKey, { ...submission, note: "Changed" });
    expect(await stripsFor(event.id, null)).toEqual([]);
    expect(await stripsFor(event.id, key)).toMatchObject([{ hidden: true, note: submission.note }]);
  });

  test("an album holds at most 200 strips", async () => {
    const { event } = await events.createEvent(draft);
    const folder = `events/${event.id}`;
    const late = await events.issueStripUpload(event.id, { full: 1000, thumb: 500 });
    const others = Array.from({ length: 200 }, (_, i) => String(i).padStart(17, "0"));
    await Promise.all([
      fillFile(`${folder}/thumb/${late.strip}.jpg`),
      ...[late.strip, ...others].map((strip) => fillFile(`${folder}/full/${strip}.jpg`)),
      ...others.map((strip) => fillFile(`${folder}/records/${strip}~e30`)),
    ]);
    await expect(events.recordStrip(event.id, late.strip, late.key, submission)).rejects.toEqual(reject(409));
    await expect(events.issueStripUpload(event.id, { full: 1000, thumb: 500 })).rejects.toEqual(reject(409));
  });

  test("a closed album still shows on the big screen", async () => {
    const { event, key } = await events.createEvent(draft);
    await addStrip(event.id);
    await events.updateEvent(event.id, key, { guestAlbum: false });
    await expect(stripsFor(event.id, null)).rejects.toEqual(reject(403));
    expect(await stripsFor(event.id, events.screenKey(event.id))).toHaveLength(1);
  });

  test("guests always see their own strip, even hidden or in a private album", async () => {
    const { event, key } = await events.createEvent(draft);
    const [a, b] = [await addStrip(event.id), await addStrip(event.id)];
    await events.setStripHidden(event.id, a.strip, key, true);
    const sent = `${a.strip}.${a.key}`;
    const listed = async (header: string) =>
      (await stripsFor(event.id, null, header)).map((s) => s.id).sort();
    expect(await listed(sent)).toEqual([a.strip, b.strip].sort());
    expect(await listed(`${a.strip}.${b.key}`)).toEqual([b.strip]);
    await events.updateEvent(event.id, key, { guestAlbum: false });
    expect(await listed(sent)).toEqual([a.strip]);
    await expect(listed(`${a.strip}.${b.key}`)).rejects.toEqual(reject(403));
  });

  test("takes no more photos once closed", async () => {
    const { event, key } = await events.createEvent(draft);
    await events.updateEvent(event.id, key, { isOpen: false });
    await expect(events.issueStripUpload(event.id, { full: 1000, thumb: 500 })).rejects.toEqual(reject(403));
  });

  test("guests can only delete their own strip", async () => {
    const { event } = await events.createEvent(draft);
    const [a, b] = [await addStrip(event.id), await addStrip(event.id)];
    await expect(events.deleteStrip(event.id, a.strip, b.key)).rejects.toEqual(reject(403));
    await events.deleteStrip(event.id, a.strip, a.key);
    expect((await stripsFor(event.id, null)).map((s) => s.id)).toEqual([b.strip]);
  });

  test("deleting an event removes all its files", async () => {
    const { event, key } = await events.createEvent(draft);
    await addStrip(event.id);
    await expect(events.deleteEvent(event.id, "wrong")).rejects.toEqual(reject(403));
    await events.deleteEvent(event.id, key);
    expect(await files.localStore.list(`events/${event.id}/`)).toEqual([]);
    expect(await events.readEvent(event.id)).toBeNull();
  });

  test("the host key is never sent out", async () => {
    const { event, key } = await events.createEvent(draft);
    const publicJson = JSON.stringify([event, await events.readEvent(event.id)]);
    expect(publicJson).not.toContain(key);
    expect(publicJson).not.toContain("hash");
  });
});

describe("event form", () => {
  test("cleans up extra spaces and odd characters", () => {
    const { name } = events.EventDraft.parse({
      name: "  Rani\n\t& \u202eDimas  ",
      details: "",
      frame: "hajatan",
      color: "",
      texts: {},
    });
    expect(name).toBe("Rani & Dimas");
  });

  test("replaces half an emoji", () => {
    const { note } = events.StripSubmission.parse({ name: "", note: "Selamat \ud83c", w: 200, h: 600 });
    expect(note).toBe("Selamat \ufffd");
  });

  test("rejects an empty name or an unknown frame", () => {
    const base = { name: "A", details: "", frame: "hajatan", color: "", texts: {} };
    expect(events.EventDraft.safeParse({ ...base, name: "   " }).success).toBe(false);
    expect(events.EventDraft.safeParse({ ...base, frame: "unknown" }).success).toBe(false);
  });
});

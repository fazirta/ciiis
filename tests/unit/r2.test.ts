import { afterEach, describe, expect, test, vi } from "vitest";
import { r2, parseList } from "@/lib/server/store-r2";

const store = r2({ accountId: "account", bucket: "ciiis", accessKeyId: "id", secretAccessKey: "top-secret" });
const file = (key: string) =>
  `<Contents><Key>${key}</Key><LastModified>2026-12-01T00:00:00.000Z</LastModified><Size>12</Size></Contents>`;
const list = (items: string, next = "") =>
  `<?xml version="1.0"?><ListBucketResult>${items}${next && `<NextContinuationToken>${next}</NextContinuationToken>`}</ListBucketResult>`;

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("reads the file list from XML", () => {
  const { files, cursor } = parseList(list(file("events/a&amp;b/thumb/1.jpg"), "abc="));
  expect(files).toEqual([{ key: "events/a&b/thumb/1.jpg", size: 12, modifiedAt: Date.UTC(2026, 11, 1) }]);
  expect(cursor).toBe("abc=");
});

test("follows a long list to the end", async () => {
  const responses = [list(file("duos/1"), "more"), list(file("duos/2"))];
  const load = vi.fn(async (_: Request) => new Response(responses.shift()));
  vi.stubGlobal("fetch", load);
  expect((await store.list("duos/")).map((file) => file.key)).toEqual(["duos/1", "duos/2"]);
  expect(load.mock.calls[1][0].url).toContain("continuation-token=more");
});

test("sends the content length R2 asks for", async () => {
  const load = vi.fn(async (_: Request) => new Response());
  vi.stubGlobal("fetch", load);
  await store.put("events/x/info.json", '{"name":"Résépsi"}', "application/json");
  expect(load.mock.calls[0][0].headers.get("content-length")).toBe("20");
});

describe("signed links", () => {
  test("locks an upload to its type and size", async () => {
    const { url, headers } = await store.uploadUrl("events/x/full/1.jpg", "image/jpeg", 1234);
    const q = new URL(url).searchParams;
    expect(q.get("X-Amz-SignedHeaders")).toBe("cache-control;content-length;content-type;host");
    expect(q.get("X-Amz-Expires")).toBe("600");
    expect(headers).toEqual({ "content-type": "image/jpeg", "cache-control": "private, max-age=7200" });
  });

  test("reuses a download link for an hour so images stay cached", async () => {
    vi.useFakeTimers({ now: Date.UTC(2026, 11, 29, 10, 5) });
    const a = await store.downloadUrl("events/x/thumb/1.jpg");
    vi.setSystemTime(Date.UTC(2026, 11, 29, 10, 55));
    expect(await store.downloadUrl("events/x/thumb/1.jpg")).toBe(a);
    vi.setSystemTime(Date.UTC(2026, 11, 29, 11, 1));
    expect(await store.downloadUrl("events/x/thumb/1.jpg")).not.toBe(a);
  });

  test("never puts the secret in a link", async () => {
    expect(await store.downloadUrl("events/x/thumb/1.jpg")).not.toContain("top-secret");
  });
});

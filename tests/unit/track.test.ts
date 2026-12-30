import { afterEach, beforeEach, expect, test, vi } from "vitest";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1";

type Sent = { batch: { event: string; properties: Record<string, unknown>; options: object }[] };
const request = vi.fn(async (_url: string, _init: RequestInit) => new Response("{}"));
const sent = () => request.mock.calls.map(([, init]) => JSON.parse(init.body as string) as Sent);

type Visit = { token?: string; referrer?: string; browser?: object };

async function open(address: string, { token = "phc_test", referrer = "", browser }: Visit = {}) {
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN", token);
  vi.stubGlobal("location", new URL(address));
  vi.stubGlobal("document", { referrer });
  vi.stubGlobal("navigator", { userAgent: IPHONE, maxTouchPoints: 5, ...browser });
  return import("@/lib/track");
}

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("fetch", request);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  request.mockClear();
});

test.each([
  ["https://example.com/s/abcde23456?from=chat#secret-key", "/s/[code]"],
  ["https://example.com/h/abcd2345/kelola#admin-key", "/h/[id]/kelola"],
])("the private part of %s stays in the browser", async (address, path) => {
  const { trackPage, trackLeave } = await open(address, { referrer: address });
  trackPage();
  trackLeave();
  await Promise.resolve();
  const body = JSON.stringify(sent());
  for (const secret of ["abcde23456", "abcd2345", "secret-key", "admin-key", "from=chat"])
    expect(body).not.toContain(secret);
  expect(sent()[0].batch[0].properties).toMatchObject({
    $pathname: path,
    $current_url: `https://example.com${path}`,
    $referring_domain: "example.com",
  });
});

test("events from the same moment share one request, starting with the page", async () => {
  const { track } = await open("https://example.com/foto/hasil");
  track("sticker_used", { mode: "booth", sticker: "star" });
  track("sticker_used", { mode: "booth", sticker: "heart" });
  await Promise.resolve();
  expect(request).toHaveBeenCalledTimes(1);
  const [url, init] = request.mock.calls[0];
  expect(url).toBe("/api/tally");
  expect(init).toMatchObject({ credentials: "omit", referrerPolicy: "no-referrer", keepalive: true });
  expect(init.headers).toMatchObject({ Authorization: "Bearer phc_test" });
  expect(sent()[0].batch.map((x) => x.properties.sticker ?? x.event)).toEqual(["$pageview", "star", "heart"]);
  expect(sent()[0].batch[0].options).toEqual({ cookieless_mode: true, process_person_profile: false });
});

test("leaving a page tells how long it was open", async () => {
  const { trackPage, trackLeave } = await open("https://example.com/frame");
  const clock = vi.spyOn(Date, "now").mockReturnValue(1_000);
  trackPage();
  clock.mockReturnValue(43_500);
  trackLeave();
  await Promise.resolve();
  expect(sent()[0].batch.map((x) => x.event)).toEqual(["$pageview", "$pageleave"]);
  expect(sent()[0].batch[1].properties).toMatchObject({
    $prev_pageview_pathname: "/frame",
    $prev_pageview_duration: 42.5,
  });
  clock.mockRestore();
});

test("a page is counted once, with the campaign that brought the visitor", async () => {
  const { trackPage } = await open("https://example.com/?utm_source=tiktok&name=Rani");
  trackPage();
  trackPage();
  await Promise.resolve();
  expect(sent()).toHaveLength(1);
  const { properties } = sent()[0].batch[0];
  expect(properties).toMatchObject({ utm_source: "tiktok", $referring_domain: "$direct" });
  expect(JSON.stringify(properties)).not.toContain("Rani");
});

test.each<[string, Visit]>([
  ["there is no token", { token: "" }],
  ["Do Not Track is on", { browser: { doNotTrack: "1" } }],
  ["Global Privacy Control is on", { browser: { globalPrivacyControl: true } }],
  ["the browser is automated", { browser: { webdriver: true } }],
  ["the visitor is a crawler", { browser: { userAgent: `${IPHONE} (compatible; Googlebot/2.1)` } }],
])("nothing is sent when %s", async (_, visit) => {
  const { trackPage } = await open("https://example.com/", visit);
  trackPage();
  await Promise.resolve();
  expect(request).not.toHaveBeenCalled();
});

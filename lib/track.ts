import { describeBrowser } from "./browser";
import { redactPath } from "./redact-url";

export type Mode = "booth" | "duo" | "event";

export type StripInfo = {
  mode: Mode;
  theme: string;
  frame: string;
  color: string;
  filter: string;
  stickers: number;
  doodled: boolean;
  address: boolean;
};

type Events = {
  theme_picked: { theme: string; frame: string; picked: "theme" | "frame" | "own frame" };
  text_idea_used: { frame: string };
  camera_ready: { mode: Mode; theme: string };
  camera_failed: { mode: Mode; theme: string; reason: string };
  photos_finished: { mode: Mode; theme: string; gallery: boolean };
  save_opened: StripInfo;
  strip_saved: StripInfo & { format: string; method: "share" | "download" | "copy" };
  save_failed: StripInfo & { format: string; error: string };
  sticker_used: { mode: Mode; sticker: string };
  duo_sent: { theme: string; side: "first" | "second" };
  event_created: { frame: string; color: string };
  strip_sent: StripInfo;
  send_failed: { mode: Mode; error: string };
  album_downloaded: { strips: number };
  card_downloaded: { kind: string };
  custom_frame_saved: { kind: string };
};

type Properties = Record<string, string | number | boolean | undefined>;

const TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const ENDPOINT = "/api/tally";
const ROBOTS = /bot|crawl|spider|slurp|lighthouse|headless/i;

const allowed = () =>
  !!TOKEN &&
  isSecureContext &&
  !navigator.webdriver &&
  !ROBOTS.test(navigator.userAgent) &&
  navigator.doNotTrack !== "1" &&
  !(navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl;

const now = () => new Date().toISOString();

const visitor = (): Properties => {
  const path = redactPath(location.pathname);
  return {
    $host: location.host,
    $pathname: path,
    $current_url: location.origin + path,
    $raw_user_agent: navigator.userAgent,
    $timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    ...describeBrowser(navigator.userAgent, navigator.maxTouchPoints),
  };
};

const record = (event: string, properties: Properties) => ({
  event,
  uuid: crypto.randomUUID(),
  distinct_id: "$posthog_cookieless",
  timestamp: now(),
  options: { cookieless_mode: true, process_person_profile: false },
  properties: { ...visitor(), ...properties },
});

let queue: ReturnType<typeof record>[] = [];

function flush() {
  const batch = queue;
  queue = [];
  void fetch(ENDPOINT, {
    method: "POST",
    keepalive: true,
    credentials: "omit",
    referrerPolicy: "no-referrer",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
      "PostHog-Sdk-Info": "ciiis/1.0.0",
      "PostHog-Request-Id": crypto.randomUUID(),
      "PostHog-Attempt": "1",
      "PostHog-Request-Timestamp": now(),
    },
    body: JSON.stringify({ created_at: now(), batch }),
  }).catch(() => {});
}

function send(event: string, properties: Properties) {
  if (!allowed()) return;
  if (!queue.length) queueMicrotask(flush);
  queue.push(record(event, properties));
}

let page = { path: "", since: 0 };

function origin(): Properties {
  const from = document.referrer ? new URL(document.referrer) : null;
  const query = new URLSearchParams(location.search);
  const campaign = ["utm_source", "utm_medium", "utm_campaign"].map((name) => [name, query.get(name)]);
  return {
    $referrer: from ? `${from.protocol}//${from.host}` : "$direct",
    $referring_domain: from?.host ?? "$direct",
    ...Object.fromEntries(campaign.filter(([, value]) => value)),
  };
}

export function trackPage() {
  const path = redactPath(location.pathname);
  if (path === page.path) return;
  page = { path, since: Date.now() };
  send("$pageview", origin());
}

export function track<E extends keyof Events>(event: E, properties: Events[E]) {
  trackPage();
  send(event, properties);
}

export const trackLeave = () =>
  send("$pageleave", {
    $prev_pageview_pathname: page.path,
    $prev_pageview_duration: (Date.now() - page.since) / 1000,
  });

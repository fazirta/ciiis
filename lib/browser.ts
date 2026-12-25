const APP_PATTERNS: readonly [RegExp, string][] = [
  [/Instagram/i, "Instagram"],
  [/musical_ly|BytedanceWebview|TikTok|trill/i, "TikTok"],
  [/FBAN|FBAV|FB_IAB/i, "Facebook"],
  [/Barcelona/i, "Threads"],
  [/Twitter/i, "X"],
  [/\bLine\//i, "LINE"],
  [/Telegram/i, "Telegram"],
  [/Snapchat/i, "Snapchat"],
];

export const detectApp = (ua: string) => APP_PATTERNS.find(([p]) => p.test(ua))?.[1] ?? null;
export const detectOs = (ua: string, touchPoints = 0): "ios" | "android" | "other" =>
  /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)
    ? "ios"
    : /Android/.test(ua)
      ? "android"
      : "other";

export const inAppBrowser = () => detectApp(navigator.userAgent);
export const currentOs = () => detectOs(navigator.userAgent, navigator.maxTouchPoints);

export function browserLink(url: string, os: ReturnType<typeof currentOs>) {
  const u = new URL(url);
  if (os === "android")
    return `intent://${u.host}${u.pathname}${u.search}${u.hash ? encodeURIComponent(u.hash) : ""}#Intent;scheme=${u.protocol.slice(0, -1)};package=com.android.chrome;end`;
  if (os === "ios") return `x-safari-${url}`;
  return url;
}

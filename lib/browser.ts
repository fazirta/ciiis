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

const BROWSERS: readonly [RegExp, string][] = [
  [/Edg(?:A|iOS)?\/(\d+)/, "Microsoft Edge"],
  [/(?:OPR|OPT|OPiOS)\/(\d+)/, "Opera"],
  [/SamsungBrowser\/(\d+)/, "Samsung Internet"],
  [/MiuiBrowser\/(\d+)/, "Mi Browser"],
  [/HeyTapBrowser\/(\d+)/, "HeyTap Browser"],
  [/VivoBrowser\/(\d+)/, "Vivo Browser"],
  [/UCBrowser\/(\d+)/, "UC Browser"],
  [/CriOS\/(\d+)/, "Chrome iOS"],
  [/FxiOS\/(\d+)/, "Firefox iOS"],
  [/Firefox\/(\d+)/, "Firefox"],
  [/Chrome\/(\d+)/, "Chrome"],
  [/Version\/(\d+).*Mobile\/.*Safari/, "Mobile Safari"],
  [/Version\/(\d+).*Safari/, "Safari"],
];
const DESKTOPS: readonly [RegExp, string][] = [
  [/Windows/, "Windows"],
  [/Macintosh/, "Mac OS X"],
  [/CrOS/, "Chrome OS"],
  [/Linux/, "Linux"],
];

export function describeBrowser(ua: string, touchPoints = 0) {
  const os = detectOs(ua, touchPoints);
  const browser = BROWSERS.find(([p]) => p.test(ua));
  const tablet = os === "ios" ? !/iPhone|iPod/.test(ua) : os === "android" && !/Mobile/.test(ua);
  return {
    $browser: browser?.[1] ?? "WebView",
    $browser_version: browser && Number(browser[0].exec(ua)![1]),
    $os: { ios: "iOS", android: "Android", other: DESKTOPS.find(([p]) => p.test(ua))?.[1] ?? "Other" }[os],
    $device_type: os === "other" ? "Desktop" : tablet ? "Tablet" : "Mobile",
    in_app: detectApp(ua) ?? undefined,
  };
}

export const inAppBrowser = () => detectApp(navigator.userAgent);
export const currentOs = () => detectOs(navigator.userAgent, navigator.maxTouchPoints);

export function browserLink(url: string, os: ReturnType<typeof currentOs>) {
  const u = new URL(url);
  if (os === "android")
    return `intent://${u.host}${u.pathname}${u.search}${u.hash ? encodeURIComponent(u.hash) : ""}#Intent;scheme=${u.protocol.slice(0, -1)};package=com.android.chrome;end`;
  if (os === "ios") return `x-safari-${url}`;
  return url;
}

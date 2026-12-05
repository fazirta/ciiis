const POLA_APLIKASI: readonly [RegExp, string][] = [
  [/Instagram/i, "Instagram"],
  [/musical_ly|BytedanceWebview|TikTok|trill/i, "TikTok"],
  [/FBAN|FBAV|FB_IAB/i, "Facebook"],
  [/Barcelona/i, "Threads"],
  [/Twitter/i, "X"],
  [/\bLine\//i, "LINE"],
  [/Telegram/i, "Telegram"],
  [/Snapchat/i, "Snapchat"],
];

export const kenaliAplikasi = (ua: string) => POLA_APLIKASI.find(([p]) => p.test(ua))?.[1] ?? null;
export const kenaliSistem = (ua: string, sentuh = 0): "ios" | "android" | "lain" =>
  /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && sentuh > 1)
    ? "ios"
    : /Android/.test(ua)
      ? "android"
      : "lain";

export const dalamAplikasi = () => kenaliAplikasi(navigator.userAgent);
export const sistem = () => kenaliSistem(navigator.userAgent, navigator.maxTouchPoints);

export function tautanPeramban(alamat: string, s: ReturnType<typeof sistem>) {
  const u = new URL(alamat);
  if (s === "android")
    return `intent://${u.host}${u.pathname}${u.search}${u.hash ? encodeURIComponent(u.hash) : ""}#Intent;scheme=${u.protocol.slice(0, -1)};package=com.android.chrome;end`;
  if (s === "ios") return `x-safari-${alamat}`;
  return alamat;
}

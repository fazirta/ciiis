import { describe, expect, test } from "vitest";
import { whatsAppLink } from "@/lib/share";
import { browserLink, describeBrowser, detectApp, detectOs } from "@/lib/browser";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";

describe("detecting where the page is open", () => {
  test.each([
    [`${IPHONE} Mobile/15E148 Instagram 360.0.0.30.109`, "Instagram"],
    [`${IPHONE} Mobile/15E148 musical_ly_36.1.0 BytedanceWebview/d8a21c6`, "TikTok"],
    [`${IPHONE} Mobile/15E148 [FBAN/FBIOS;FBAV/480.0]`, "Facebook"],
    [`${IPHONE} Version/26.1 Mobile/15E148 Safari/604.1`, null],
  ])("%s", (ua, name) => expect(detectApp(ua)).toBe(name));

  test("an iPad that reports itself as a Mac", () => {
    const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15";
    expect(detectOs(mac, 5)).toBe("ios");
    expect(detectOs(mac, 0)).toBe("other");
  });
});

describe("naming the browser and device", () => {
  const android = (device: string, rest: string) =>
    `Mozilla/5.0 (Linux; Android 16; ${device}) AppleWebKit/537.36 (KHTML, like Gecko) ${rest}`;

  test.each([
    [`${IPHONE} Version/26.1 Mobile/15E148 Safari/604.1`, "Mobile Safari 26 on iOS Mobile"],
    [`${IPHONE} CriOS/143.0.0.0 Mobile/15E148 Safari/604.1`, "Chrome iOS 143 on iOS Mobile"],
    [`${IPHONE} Mobile/15E148 musical_ly_36.1.0 BytedanceWebview/d8a21c6`, "WebView on iOS Mobile in TikTok"],
    [android("SM-A556E", "Chrome/143.0.0.0 Mobile Safari/537.36"), "Chrome 143 on Android Mobile"],
    [
      android("SM-A556E", "SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36"),
      "Samsung Internet 29 on Android Mobile",
    ],
    [
      android("2409BRN2CA; wv", "Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 trill_380"),
      "Chrome 143 on Android Mobile in TikTok",
    ],
    [android("SM-X520", "Chrome/143.0.0.0 Safari/537.36"), "Chrome 143 on Android Tablet"],
    [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0",
      "Microsoft Edge 143 on Windows Desktop",
    ],
  ])("%s", (ua, expected) => {
    const x = describeBrowser(ua);
    const browser = [x.$browser, x.$browser_version].filter(Boolean).join(" ");
    expect(`${browser} on ${x.$os} ${x.$device_type}${x.in_app ? ` in ${x.in_app}` : ""}`).toBe(expected);
  });
});

describe("outgoing links", () => {
  const url = "https://example.com/s/abc?x=1#key";

  test("moving to Safari or Chrome keeps the key", () => {
    expect(browserLink(url, "ios")).toBe(`x-safari-${url}`);
    const intent = browserLink(url, "android");
    expect(intent).toMatch(/^intent:\/\/example\.com\/s\/abc\?x=1%23key#Intent;scheme=https;/);
  });

  test("the WhatsApp link carries the full address", () => {
    const u = new URL(whatsAppLink("Your turn", url));
    expect(u.hash).toBe("");
    expect(u.searchParams.get("text")).toBe(`Your turn ${url}`);
  });
});

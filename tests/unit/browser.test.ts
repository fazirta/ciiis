import { describe, expect, test } from "vitest";
import { whatsAppLink } from "@/lib/share";
import { detectApp, detectOs, browserLink } from "@/lib/browser";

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

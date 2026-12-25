import { describe, expect, test } from "vitest";
import { tautanWa } from "@/lib/bagikan";
import { kenaliAplikasi, kenaliSistem, tautanPeramban } from "@/lib/peramban";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";

describe("mengenali tempat halaman dibuka", () => {
  test.each([
    [`${IPHONE} Mobile/15E148 Instagram 360.0.0.30.109`, "Instagram"],
    [`${IPHONE} Mobile/15E148 musical_ly_36.1.0 BytedanceWebview/d8a21c6`, "TikTok"],
    [`${IPHONE} Mobile/15E148 [FBAN/FBIOS;FBAV/480.0]`, "Facebook"],
    [`${IPHONE} Version/26.1 Mobile/15E148 Safari/604.1`, null],
  ])("%s", (ua, nama) => expect(kenaliAplikasi(ua)).toBe(nama));

  test("iPad yang menyamar jadi Mac tetap ketahuan", () => {
    const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15";
    expect(kenaliSistem(mac, 5)).toBe("ios");
    expect(kenaliSistem(mac, 0)).toBe("lain");
  });
});

describe("tautan keluar", () => {
  const alamat = "https://contoh.id/s/abc?x=1#kunci";

  test("pindah ke Safari dan Chrome tanpa kehilangan kuncinya", () => {
    expect(tautanPeramban(alamat, "ios")).toBe(`x-safari-${alamat}`);
    const intent = tautanPeramban(alamat, "android");
    expect(intent).toMatch(/^intent:\/\/contoh\.id\/s\/abc\?x=1%23kunci#Intent;scheme=https;/);
  });

  test("tautan WhatsApp membawa alamat lengkap", () => {
    const u = new URL(tautanWa("Giliranmu, ya.", alamat));
    expect(u.hash).toBe("");
    expect(u.searchParams.get("text")).toBe(`Giliranmu, ya. ${alamat}`);
  });
});

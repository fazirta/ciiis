import { describe, expect, test } from "vitest";
import { DAFTAR_FRAME } from "@/lib/frame";
import { DAFTAR_NASKAH, DAFTAR_SAMBUNG } from "@/lib/naskah";
import { FRAME_NASKAH } from "@/lib/padanan";

describe.each(DAFTAR_NASKAH.map((n) => [n.id, n] as const))("naskah %s", (id, n) => {
  test("aba-abanya pendek dan tidak berulang", () => {
    const aba = n.adegan.map((a) => a.arahan);
    expect(new Set(aba).size).toBe(4);
    for (const a of aba) expect(a.length).toBeLessThanOrEqual(28);
  });

  test("gambar adegannya utuh di segala lebar", () => {
    for (const a of n.adegan)
      for (const lebar of [60, 100, 130, 176, 260]) expect(a.prop(lebar)).not.toMatch(/undefined|NaN/);
  });

  test("punya frame pasangan", () => {
    expect(DAFTAR_FRAME.map((f) => f.id)).toContain(FRAME_NASKAH[id]);
  });
});

test.each(DAFTAR_SAMBUNG.map((n) => [n.id, n] as const))(
  "naskah sambung %s punya aba-aba dua sisi",
  (_, n) => {
    expect(n.adegan).toHaveLength(4);
    for (const a of n.adegan) {
      expect(a.arahan).toHaveLength(2);
      expect(a.prop(300)).not.toMatch(/undefined|NaN/);
    }
  },
);

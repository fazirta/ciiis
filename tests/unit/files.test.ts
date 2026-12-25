import { describe, expect, test } from "vitest";
import { setDpi } from "@/lib/render/dpi";
import { createPdf } from "@/lib/render/pdf";

const jfif = [
  0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xd9,
];

describe("setting the print size of a JPEG", () => {
  test("updates an existing marker", () => {
    const result = setDpi(new Uint8Array(jfif), 300);
    expect(result).toHaveLength(jfif.length);
    expect(Array.from(result.slice(13, 18))).toEqual([1, 1, 44, 1, 44]);
  });

  test("adds a marker when there is none", () => {
    const result = setDpi(new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 7]), 400);
    expect(result).toHaveLength(5 + 18);
    expect(Array.from(result.slice(13, 18))).toEqual([1, 1, 144, 1, 144]);
    expect(Array.from(result.slice(-3))).toEqual([0xff, 0xdb, 7]);
  });

  test("leaves other files alone", () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
    expect(setDpi(png, 300)).toBe(png);
  });
});

describe("creating a PDF", () => {
  const jpeg = new Uint8Array(jfif);
  const page = { jpeg, px: 10, py: 14, widthMm: 210, heightMm: 297 };
  const content = Buffer.from(createPdf([page, page], "Cards for “Rani”"));
  const text = content.toString("latin1");

  test("the xref table points at the right offsets", () => {
    const start = Number(text.match(/startxref\n(\d+)/)![1]);
    expect(text.slice(start, start + 4)).toBe("xref");
    const offsets = Array.from(text.slice(start).matchAll(/(\d{10}) 00000 n/g), (m) => Number(m[1]));
    expect(offsets).toHaveLength(9);
    offsets.forEach((offset, i) =>
      expect(text.slice(offset, offset + 8)).toMatch(new RegExp(`^${i + 1} 0 obj`)),
    );
  });

  test("has the right page size and count", () => {
    expect(text).toContain("/Count 2");
    expect(text.match(/MediaBox\[0 0 595\.28 841\.89\]/g)).toHaveLength(2);
  });

  test("embeds the image untouched", () => {
    expect(content.includes(Buffer.from(jpeg))).toBe(true);
  });
});

import { describe, expect, test } from "vitest";
import { tandaiDpi } from "@/lib/mesin/dpi";
import { buatPdf } from "@/lib/mesin/pdf";

const jfif = [
  0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xd9,
];

describe("menandai ukuran cetak di JPEG", () => {
  test("mengubah penanda yang sudah ada", () => {
    const h = tandaiDpi(new Uint8Array(jfif), 300);
    expect(h).toHaveLength(jfif.length);
    expect(Array.from(h.slice(13, 18))).toEqual([1, 1, 44, 1, 44]);
  });

  test("menyisipkan penanda kalau belum ada", () => {
    const h = tandaiDpi(new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 7]), 400);
    expect(h).toHaveLength(5 + 18);
    expect(Array.from(h.slice(13, 18))).toEqual([1, 1, 144, 1, 144]);
    expect(Array.from(h.slice(-3))).toEqual([0xff, 0xdb, 7]);
  });

  test("berkas selain JPEG dibiarkan", () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
    expect(tandaiDpi(png, 300)).toBe(png);
  });
});

describe("membuat PDF", () => {
  const jpeg = new Uint8Array(jfif);
  const halaman = { jpeg, px: 10, py: 14, lebarMm: 210, tinggiMm: 297 };
  const isi = Buffer.from(buatPdf([halaman, halaman], "Kartu “Rani”"));
  const teks = isi.toString("latin1");

  test("daftar isinya menunjuk tempat yang benar", () => {
    const awal = Number(teks.match(/startxref\n(\d+)/)![1]);
    expect(teks.slice(awal, awal + 4)).toBe("xref");
    const letak = Array.from(teks.slice(awal).matchAll(/(\d{10}) 00000 n/g), (m) => Number(m[1]));
    expect(letak).toHaveLength(9);
    letak.forEach((l, i) => expect(teks.slice(l, l + 8)).toMatch(new RegExp(`^${i + 1} 0 obj`)));
  });

  test("ukurannya A4 dan jumlah halamannya pas", () => {
    expect(teks).toContain("/Count 2");
    expect(teks.match(/MediaBox\[0 0 595\.28 841\.89\]/g)).toHaveLength(2);
  });

  test("gambarnya masuk apa adanya", () => {
    expect(isi.includes(Buffer.from(jpeg))).toBe(true);
  });
});

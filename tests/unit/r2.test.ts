import { afterEach, describe, expect, test, vi } from "vitest";
import { r2, uraiDaftar } from "@/lib/server/gudang-r2";

const gudang = r2({ akun: "akun", ember: "ciiis", accessKeyId: "id", secretAccessKey: "rahasia" });
const berkas = (kunci: string) =>
  `<Contents><Key>${kunci}</Key><LastModified>2026-12-01T00:00:00.000Z</LastModified><Size>12</Size></Contents>`;
const daftar = (isi: string, lanjut = "") =>
  `<?xml version="1.0"?><ListBucketResult>${isi}${lanjut && `<NextContinuationToken>${lanjut}</NextContinuationToken>`}</ListBucketResult>`;

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("membaca daftar berkas dari XML", () => {
  const { isi, lanjut } = uraiDaftar(daftar(berkas("h/a&amp;b/k/1.jpg"), "abc="));
  expect(isi).toEqual([{ kunci: "h/a&b/k/1.jpg", ukuran: 12, diubah: Date.UTC(2026, 11, 1) }]);
  expect(lanjut).toBe("abc=");
});

test("daftar panjang diambil sampai habis", async () => {
  const jawaban = [daftar(berkas("s/1"), "lanjut"), daftar(berkas("s/2"))];
  const ambil = vi.fn(async (_: Request) => new Response(jawaban.shift()));
  vi.stubGlobal("fetch", ambil);
  expect((await gudang.daftar("s/")).map((b) => b.kunci)).toEqual(["s/1", "s/2"]);
  expect(ambil.mock.calls[1][0].url).toContain("continuation-token=lanjut");
});

describe("tautan bertanda tangan", () => {
  test("unggahan dikunci ke jenis dan ukurannya", async () => {
    const { url, kepala } = await gudang.tautanUnggah("h/x/b/1.jpg", "image/jpeg", 1234);
    const q = new URL(url).searchParams;
    expect(q.get("X-Amz-SignedHeaders")).toBe("cache-control;content-length;content-type;host");
    expect(q.get("X-Amz-Expires")).toBe("600");
    expect(kepala).toEqual({ "content-type": "image/jpeg", "cache-control": "private, max-age=7200" });
  });

  test("tautan unduh sama selama satu jam supaya gambarnya tidak dimuat ulang", async () => {
    vi.useFakeTimers({ now: Date.UTC(2026, 11, 29, 10, 5) });
    const a = await gudang.tautanUnduh("h/x/k/1.jpg");
    vi.setSystemTime(Date.UTC(2026, 11, 29, 10, 55));
    expect(await gudang.tautanUnduh("h/x/k/1.jpg")).toBe(a);
    vi.setSystemTime(Date.UTC(2026, 11, 29, 11, 1));
    expect(await gudang.tautanUnduh("h/x/k/1.jpg")).not.toBe(a);
  });

  test("kunci rahasianya tidak ikut di tautan", async () => {
    expect(await gudang.tautanUnduh("h/x/k/1.jpg")).not.toContain("rahasia");
  });
});

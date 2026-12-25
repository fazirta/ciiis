import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";

const folder = mkdtempSync(join(tmpdir(), "ciiis-"));
let sebelahan: typeof import("@/lib/server/sebelahan");
let hajatan: typeof import("@/lib/server/hajatan");
let lokal: typeof import("@/lib/server/gudang-lokal");

beforeAll(async () => {
  vi.stubEnv("RAHASIA", "rahasia-uji");
  vi.stubEnv("R2_BUCKET", "");
  vi.spyOn(process, "cwd").mockReturnValue(folder);
  sebelahan = await import("@/lib/server/sebelahan");
  hajatan = await import("@/lib/server/hajatan");
  lokal = await import("@/lib/server/gudang-lokal");
});
afterAll(() => {
  vi.useRealTimers();
  rmSync(folder, { recursive: true, force: true });
});

const tolak = (status: number) => expect.objectContaining({ status });
const isiBerkas = (kunci: string) => lokal.tulisBerkas(kunci, new Uint8Array([1, 2, 3]));

describe("tautan unggah lokal", () => {
  const urai = (url: string) => new URL(url, "http://x").searchParams;

  test("hanya berlaku untuk berkas dan ukuran yang ditandatangani", async () => {
    const q = urai((await lokal.lokal.tautanUnggah("s/abc/a", "image/jpeg", 500)).url);
    expect(lokal.periksaTautan("PUT", "s/abc/a", q)).toBe(true);
    expect(lokal.periksaTautan("GET", "s/abc/a", q)).toBe(false);
    expect(lokal.periksaTautan("PUT", "s/abc/b", q)).toBe(false);
    q.set("u", "999999");
    expect(lokal.periksaTautan("PUT", "s/abc/a", q)).toBe(false);
  });

  test("kedaluwarsa", async () => {
    vi.useFakeTimers();
    const q = urai((await lokal.lokal.tautanUnggah("s/abc/a", "image/jpeg", 500)).url);
    vi.advanceTimersByTime(601_000);
    expect(lokal.periksaTautan("PUT", "s/abc/a", q)).toBe(false);
    vi.useRealTimers();
  });

  test("tidak bisa keluar dari foldernya", async () => {
    await expect(isiBerkas("s/../../kabur")).rejects.toThrow();
    await expect(isiBerkas("/etc/passwd")).rejects.toThrow();
  });
});

describe("Sebelahan", () => {
  const akses = "a".repeat(43);

  test("cuma terbuka untuk yang memegang tautannya", async () => {
    const { kode } = await sebelahan.buatSebelahan(akses, 500);
    await expect(sebelahan.bukaSebelahan(kode, akses)).resolves.toBeTruthy();
    await expect(sebelahan.bukaSebelahan(kode, "b".repeat(43))).rejects.toEqual(tolak(403));
    await expect(sebelahan.bukaSebelahan(kode, null)).rejects.toEqual(tolak(403));
    await expect(sebelahan.bukaSebelahan("zzzzzzzzzz", akses)).rejects.toEqual(tolak(404));
  });

  test("foto muncul setelah dikirim dan hilang setelah dihapus", async () => {
    const { kode } = await sebelahan.buatSebelahan(akses, 500);
    expect(await sebelahan.isiSebelahan(kode)).toEqual({ a: null, b: null });
    await isiBerkas(`s/${kode}/a`);
    expect(await sebelahan.isiSebelahan(kode)).toEqual({ a: expect.stringContaining(kode), b: null });
    await sebelahan.hapusSebelahan(kode);
    expect(await lokal.lokal.daftar(`s/${kode}/`)).toEqual([]);
    await expect(sebelahan.bukaSebelahan(kode, akses)).rejects.toEqual(tolak(404));
  });

  test("terkunci setelah 24 jam", async () => {
    const { kode, habis } = await sebelahan.buatSebelahan(akses, 500);
    vi.useFakeTimers({ now: habis + 1000 });
    await expect(sebelahan.bukaSebelahan(kode, akses)).rejects.toEqual(tolak(410));
    vi.useRealTimers();
    expect(await lokal.lokal.daftar(`s/${kode}/`)).toEqual([]);
  });
});

describe("Hajatan", () => {
  const isian = {
    nama: "Rani & Dimas",
    keterangan: "Solo",
    frame: "hajatan",
    warna: "gading",
    isian: {},
  } as const;
  const catatan = { nama: "Bude", ucapan: "Samawa 🎉", w: 200, h: 600 };

  async function tamu(id: string, isi = catatan) {
    const t = await hajatan.terimaStrip(id, { besar: 1000, kecil: 500 });
    await isiBerkas(`h/${id}/b/${t.strip}.jpg`);
    await isiBerkas(`h/${id}/k/${t.strip}.jpg`);
    await hajatan.catatStrip(id, t.strip, t.kunci, isi);
    return t;
  }

  test("strip tamu masuk album, yang terbaru di depan", async () => {
    const { acara } = await hajatan.buatAcara(isian);
    await tamu(acara.id, { ...catatan, nama: "Pertama" });
    await tamu(acara.id, { ...catatan, nama: "Kedua" });
    const album = await hajatan.daftarStrip(acara.id, null);
    expect(album.map((s) => s.nama).sort()).toEqual(["Kedua", "Pertama"]);
    expect(album[0].waktu).toBeGreaterThanOrEqual(album[1].waktu);
    expect(album[0].ucapan).toBe("Samawa 🎉");
  });

  test("strip baru dicatat setelah fotonya sampai dan kuncinya cocok", async () => {
    const { acara } = await hajatan.buatAcara(isian);
    const t = await hajatan.terimaStrip(acara.id, { besar: 1000, kecil: 500 });
    await expect(hajatan.catatStrip(acara.id, t.strip, t.kunci, catatan)).rejects.toEqual(tolak(409));
    await expect(hajatan.catatStrip(acara.id, t.strip, "ngawur", catatan)).rejects.toEqual(tolak(403));
  });

  test("yang disembunyikan tinggal terlihat oleh tuan rumah", async () => {
    const { acara, kunci } = await hajatan.buatAcara(isian);
    const { strip } = await tamu(acara.id);
    await expect(hajatan.sembunyikanStrip(acara.id, strip, null, true)).rejects.toEqual(tolak(403));
    await hajatan.sembunyikanStrip(acara.id, strip, kunci, true);
    expect(await hajatan.daftarStrip(acara.id, null)).toEqual([]);
    expect(await hajatan.daftarStrip(acara.id, kunci)).toMatchObject([{ id: strip, sembunyi: true }]);
    await hajatan.sembunyikanStrip(acara.id, strip, kunci, false);
    expect(await hajatan.daftarStrip(acara.id, null)).toHaveLength(1);
  });

  test("album tertutup masih bisa tampil di layar besar", async () => {
    const { acara, kunci } = await hajatan.buatAcara(isian);
    await tamu(acara.id);
    await hajatan.ubahAcara(acara.id, kunci, { albumTamu: false });
    await expect(hajatan.daftarStrip(acara.id, null)).rejects.toEqual(tolak(403));
    expect(await hajatan.daftarStrip(acara.id, hajatan.kunciLayar(acara.id))).toHaveLength(1);
  });

  test("tidak menerima foto lagi setelah ditutup", async () => {
    const { acara, kunci } = await hajatan.buatAcara(isian);
    await hajatan.ubahAcara(acara.id, kunci, { terbuka: false });
    await expect(hajatan.terimaStrip(acara.id, { besar: 1000, kecil: 500 })).rejects.toEqual(tolak(403));
  });

  test("tamu cuma bisa menghapus stripnya sendiri", async () => {
    const { acara } = await hajatan.buatAcara(isian);
    const [a, b] = [await tamu(acara.id), await tamu(acara.id)];
    await expect(hajatan.hapusStrip(acara.id, a.strip, b.kunci)).rejects.toEqual(tolak(403));
    await hajatan.hapusStrip(acara.id, a.strip, a.kunci);
    expect((await hajatan.daftarStrip(acara.id, null)).map((s) => s.id)).toEqual([b.strip]);
  });

  test("menghapus acara membersihkan semua berkasnya", async () => {
    const { acara, kunci } = await hajatan.buatAcara(isian);
    await tamu(acara.id);
    await expect(hajatan.hapusAcara(acara.id, "ngawur")).rejects.toEqual(tolak(403));
    await hajatan.hapusAcara(acara.id, kunci);
    expect(await lokal.lokal.daftar(`h/${acara.id}/`)).toEqual([]);
    expect(await hajatan.bacaAcara(acara.id)).toBeNull();
  });

  test("kunci pengelola tidak pernah ikut terkirim", async () => {
    const { acara, kunci } = await hajatan.buatAcara(isian);
    const umum = JSON.stringify([acara, await hajatan.bacaAcara(acara.id)]);
    expect(umum).not.toContain(kunci);
    expect(umum).not.toContain("sidik");
  });
});

describe("isian acara", () => {
  test("spasi berlebih dan karakter aneh dirapikan", () => {
    const { nama } = hajatan.IsianAcara.parse({
      nama: "  Rani\n\t& \u202eDimas  ",
      keterangan: "",
      frame: "hajatan",
      warna: "",
      isian: {},
    });
    expect(nama).toBe("Rani & Dimas");
  });

  test("nama kosong dan frame asing ditolak", () => {
    const dasar = { nama: "A", keterangan: "", frame: "hajatan", warna: "", isian: {} };
    expect(hajatan.IsianAcara.safeParse({ ...dasar, nama: "   " }).success).toBe(false);
    expect(hajatan.IsianAcara.safeParse({ ...dasar, frame: "apa" }).success).toBe(false);
  });
});

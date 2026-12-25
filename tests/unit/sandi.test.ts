import { describe, expect, test } from "vitest";
import { aksesDari, bongkar, kemas, kunciBaru } from "@/lib/sandi";

const foto = (isi: string) => new Blob([isi], { type: "image/jpeg" });

describe("mengunci foto Sebelahan", () => {
  test("isinya kembali utuh dengan kunci yang sama", async () => {
    const kunci = kunciBaru();
    const paket = await kemas(kunci, { nama: "Rani", naskah: "kangen" }, [
      foto("satu"),
      foto(""),
      foto("tiga"),
    ]);
    const { kepala, berkas } = await bongkar<{ nama: string }>(kunci, await paket.arrayBuffer());
    expect(kepala).toEqual({ nama: "Rani", naskah: "kangen" });
    expect(await Promise.all(berkas.map((b) => b.text()))).toEqual(["satu", "", "tiga"]);
  });

  test("isinya tidak terbaca di paketnya", async () => {
    const paket = await kemas(kunciBaru(), { nama: "Rani" }, [foto("rahasia sekali")]);
    const teks = Buffer.from(await paket.arrayBuffer()).toString("latin1");
    expect(teks).not.toContain("rahasia");
    expect(teks).not.toContain("Rani");
  });

  test("kunci lain ditolak", async () => {
    const paket = await kemas(kunciBaru(), {}, [foto("satu")]);
    await expect(bongkar(kunciBaru(), await paket.arrayBuffer())).rejects.toThrow();
  });

  test("server cuma melihat turunan kuncinya", async () => {
    const kunci = kunciBaru();
    const akses = await aksesDari(kunci);
    expect(akses).toMatch(/^[\w-]{43}$/);
    expect(akses).not.toContain(kunci);
    expect(await aksesDari(kunci)).toBe(akses);
  });

  test("turunan itu tidak bisa dipakai membuka fotonya", async () => {
    const kunci = kunciBaru();
    const paket = await (await kemas(kunci, {}, [foto("satu")])).arrayBuffer();
    const mentah = Buffer.from(await aksesDari(kunci), "base64url");
    const aes = await crypto.subtle.importKey("raw", mentah, "AES-GCM", false, ["decrypt"]);
    const buka = crypto.subtle.decrypt({ name: "AES-GCM", iv: paket.slice(0, 12) }, aes, paket.slice(12));
    await expect(buka).rejects.toThrow();
  });
});

import { describe, expect, test } from "vitest";
import { accessTokenFrom, unpack, pack, newKey } from "@/lib/crypto";

const photo = (content: string) => new Blob([content], { type: "image/jpeg" });

describe("encrypting duo photos", () => {
  test("the same key gets everything back", async () => {
    const key = newKey();
    const packet = await pack(key, { name: "Rani", theme: "kangen" }, [
      photo("one"),
      photo(""),
      photo("three"),
    ]);
    const { header, files } = await unpack<{ name: string }>(key, await packet.arrayBuffer());
    expect(header).toEqual({ name: "Rani", theme: "kangen" });
    expect(await Promise.all(files.map((blob) => blob.text()))).toEqual(["one", "", "three"]);
  });

  test("the packet itself is unreadable", async () => {
    const packet = await pack(newKey(), { name: "Rani" }, [photo("top secret")]);
    const text = Buffer.from(await packet.arrayBuffer()).toString("latin1");
    expect(text).not.toContain("secret");
    expect(text).not.toContain("Rani");
  });

  test("another key is rejected", async () => {
    const packet = await pack(newKey(), {}, [photo("one")]);
    await expect(unpack(newKey(), await packet.arrayBuffer())).rejects.toThrow();
  });

  test("the server only sees a token derived from the key", async () => {
    const key = newKey();
    const accessToken = await accessTokenFrom(key);
    expect(accessToken).toMatch(/^[\w-]{43}$/);
    expect(accessToken).not.toContain(key);
    expect(await accessTokenFrom(key)).toBe(accessToken);
  });

  test("that token cannot open the photos", async () => {
    const key = newKey();
    const packet = await (await pack(key, {}, [photo("one")])).arrayBuffer();
    const raw = Buffer.from(await accessTokenFrom(key), "base64url");
    const aes = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
    const open = crypto.subtle.decrypt({ name: "AES-GCM", iv: packet.slice(0, 12) }, aes, packet.slice(12));
    await expect(open).rejects.toThrow();
  });
});

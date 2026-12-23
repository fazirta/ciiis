import { expect, type Page } from "@playwright/test";

const CONTOH = ["polos", "bukber", "wisuda", "ultah"].map((x) => `public/contoh/${x}.webp`);

export async function dariGaleri(page: Page, jumlah = 4) {
  await page.getByRole("button", { name: "Nyalakan kamera" }).waitFor();
  await page.locator("input[type=file]").first().setInputFiles(CONTOH.slice(0, jumlah));
}

export async function dariKamera(page: Page) {
  await page.getByRole("button", { name: "Nyalakan kamera" }).click();
  await page.getByRole("button", { name: "Jepret", exact: true }).click();
}

export const SIMPAN = /^(Download|Simpan ke HP)$/;

export async function unduh(page: Page, tombol: string | RegExp) {
  const [d] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: tombol }).click(),
  ]);
  const potongan: Buffer[] = [];
  for await (const p of await d.createReadStream()) potongan.push(p as Buffer);
  return { nama: d.suggestedFilename(), isi: Buffer.concat(potongan) };
}

export function ukuranJpeg(b: Buffer) {
  expect(b.readUInt16BE(0)).toBe(0xffd8);
  let i = 2;
  while (i < b.length) {
    const jenis = b.readUInt16BE(i);
    if (jenis === 0xffc0 || jenis === 0xffc2) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error("Bukan JPEG utuh");
}

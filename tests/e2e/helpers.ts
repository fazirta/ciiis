import { expect, type Page } from "@playwright/test";

export const SAMPLES = ["polos", "bukber", "wisuda", "ultah"].map((id) => `public/samples/480/${id}.webp`);

export async function fromGallery(page: Page, count = 4) {
  await page.getByRole("button", { name: "Nyalakan kamera" }).waitFor();
  await page.locator("input[type=file]").first().setInputFiles(SAMPLES.slice(0, count));
}

export async function fromCamera(page: Page) {
  await page.getByRole("button", { name: "Nyalakan kamera" }).click();
  await page.getByRole("button", { name: "Jepret", exact: true }).click();
}

export const SAVE_BUTTON = /^(Download|Simpan ke HP)$/;

export async function download(page: Page, button: string | RegExp) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: button }).click(),
  ]);
  const chunks: Buffer[] = [];
  for await (const chunk of await file.createReadStream()) chunks.push(chunk as Buffer);
  return { name: file.suggestedFilename(), data: Buffer.concat(chunks) };
}

export function jpegSize(b: Buffer) {
  expect(b.readUInt16BE(0)).toBe(0xffd8);
  let i = 2;
  while (i < b.length) {
    const marker = b.readUInt16BE(i);
    if (marker === 0xffc0 || marker === 0xffc2) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error("Not a complete JPEG");
}

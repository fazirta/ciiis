import { expect, test } from "@playwright/test";
import { fromGallery, fromCamera, SAVE_BUTTON, jpegSize, download } from "./helpers";

test("take four photos and save the strip", async ({ page }) => {
  await page.goto("/foto");
  await page.getByRole("link", { name: /Bukber/ }).click();
  await fromCamera(page);
  await expect(page.getByText("Lemes nunggu magrib")).toBeVisible();
  await page.waitForURL(/hasil/, { timeout: 40_000 });

  await page.getByRole("button", { name: "Simpan" }).click();
  const strip = await download(page, SAVE_BUTTON);
  expect(strip.name).toMatch(/^ciiis-bukber-\d{4}-\d\d-\d\d\.jpg$/);
  expect(jpegSize(strip.data)).toEqual({ w: 1200, h: 3600 });

  await page.getByRole("radio", { name: "Cetak" }).click();
  const print = await download(page, SAVE_BUTTON);
  expect(jpegSize(print.data)).toEqual({ w: 1200, h: 1800 });
  expect(print.data.readUInt16BE(14)).toBe(300);

  await page.goto("/riwayat");
  await expect(page.getByRole("heading", { name: "Fotoku" })).toBeVisible();
  await expect(page.getByText("Belum ada foto")).toHaveCount(0);

  await page.getByRole("button", { name: "Hapus semua" }).click();
  await page.getByRole("button", { name: "Ya, hapus semua" }).click();
  await expect(page.getByText("Belum ada foto")).toBeVisible();
  await page.goto("/foto", { waitUntil: "networkidle" });
  await expect(page.getByText("Foto terakhir kamu masih ada")).toHaveCount(0);
});

test("edit a strip made from gallery photos", async ({ page }) => {
  await page.goto("/foto/kamera?theme=wisuda");
  await fromGallery(page);
  await page.waitForURL(/hasil/);

  await page.getByRole("tab", { name: "Filter" }).click();
  await page.getByRole("button", { name: "Magrib" }).click();
  await expect(page.getByRole("button", { name: "Magrib" })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("tab", { name: "Filter" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Stiker" })).toBeFocused();
  await page.getByRole("button", { name: "Tambah stiker" }).first().click();
  const sticker = page.locator('g[aria-label^="Stiker"]');
  await expect(sticker).toHaveCount(1);
  const before = await sticker.getAttribute("transform");
  await sticker.focus();
  await page.keyboard.press("Shift+ArrowRight");
  await expect(sticker).not.toHaveAttribute("transform", before!);
  await page.keyboard.press("Delete");
  await expect(sticker).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(sticker).toHaveCount(1);

  await page.waitForTimeout(600);
  await page.reload();
  await page.getByRole("tab", { name: "Stiker" }).click();
  await expect(sticker).toHaveCount(1);
});

test("every camera button fits on a small laptop", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones have their own layout");
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/foto/kamera?frame=pasfoto");
  await page.getByRole("button", { name: "Nyalakan kamera" }).click();
  for (const name of ["Jepret", "Galeri", "Putar", "Pengaturan kamera"])
    await expect(page.getByRole("button", { name, exact: true }).first()).toBeInViewport({ ratio: 1 });
});

test("falls back to the gallery when the camera is blocked", async ({ browser }) => {
  const context = await browser.newContext({ permissions: [] });
  const page = await context.newPage();
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("", "NotAllowedError"));
  });
  await page.goto("/foto/kamera?theme=pasfoto");
  await page.getByRole("button", { name: "Nyalakan kamera" }).click();
  await expect(page.getByRole("heading", { name: "Kamera belum diizinkan" })).toBeVisible();
  await expect(page.getByText("Pakai foto dari galeri")).toBeVisible();
  await context.close();
});

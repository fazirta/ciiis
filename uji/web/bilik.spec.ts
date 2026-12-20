import { expect, test } from "@playwright/test";
import { dariGaleri, dariKamera, SIMPAN, ukuranJpeg, unduh } from "./bantu";

test("memotret empat kali lalu menyimpan strip", async ({ page }) => {
  await page.goto("/foto");
  await page.getByRole("link", { name: /Bukber/ }).click();
  await dariKamera(page);
  await expect(page.getByText("Muka jam empat sore.")).toBeVisible();
  await page.waitForURL(/hasil/, { timeout: 40_000 });

  await page.getByRole("button", { name: "Simpan" }).click();
  const strip = await unduh(page, SIMPAN);
  expect(strip.nama).toMatch(/^ciiis-bukber-\d{4}-\d\d-\d\d\.jpg$/);
  expect(ukuranJpeg(strip.isi)).toEqual({ w: 1200, h: 3600 });

  await page.getByRole("radio", { name: "Cetak" }).click();
  const cetak = await unduh(page, SIMPAN);
  expect(ukuranJpeg(cetak.isi)).toEqual({ w: 1200, h: 1800 });
  expect(cetak.isi.readUInt16BE(14)).toBe(300);

  await page.goto("/riwayat");
  await expect(page.getByRole("heading", { name: "Fotoku" })).toBeVisible();
  await expect(page.getByText("Masih kosong.")).toHaveCount(0);
});

test("menghias strip dari foto galeri", async ({ page }) => {
  await page.goto("/foto/kamera?naskah=wisuda");
  await dariGaleri(page);
  await page.waitForURL(/hasil/);

  await page.getByRole("tab", { name: "Filter" }).click();
  await page.getByRole("button", { name: "Magrib" }).click();
  await expect(page.getByRole("button", { name: "Magrib" })).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("tab", { name: "Filter" }).press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Stiker" })).toBeFocused();
  await page.getByRole("button", { name: "Tambah stiker" }).first().click();
  const stiker = page.locator('g[aria-label^="Stiker"]');
  await expect(stiker).toHaveCount(1);
  const awal = await stiker.getAttribute("transform");
  await stiker.focus();
  await page.keyboard.press("Shift+ArrowRight");
  await expect(stiker).not.toHaveAttribute("transform", awal!);
  await page.keyboard.press("Delete");
  await expect(stiker).toHaveCount(0);
  await page.getByRole("button", { name: "Urungkan" }).click();
  await expect(stiker).toHaveCount(1);

  await page.waitForTimeout(600);
  await page.reload();
  await page.getByRole("tab", { name: "Stiker" }).click();
  await expect(stiker).toHaveCount(1);
});

test("kamera yang ditolak tidak jadi jalan buntu", async ({ browser }) => {
  const c = await browser.newContext({ permissions: [] });
  const page = await c.newPage();
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("", "NotAllowedError"));
  });
  await page.goto("/foto/kamera?naskah=pasfoto");
  await page.getByRole("button", { name: "Nyalakan kamera" }).click();
  await expect(page.getByRole("heading", { name: "Kameranya masih tertutup." })).toBeVisible();
  await expect(page.getByText("Pakai foto dari galeri")).toBeVisible();
  await c.close();
});

import { expect, test } from "@playwright/test";
import { fromGallery, fromCamera, SAMPLES, SAVE_BUTTON, jpegSize, download } from "./helpers";

test("take four photos and save the strip", async ({ page }) => {
  await page.goto("/foto");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Bukber/ })
    .click();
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

test("waiting for the gallery is visible and can be cancelled", async ({ page }) => {
  await page.goto("/foto");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Wisuda/ })
    .click();
  const waiting = page.getByRole("dialog", { name: "Nunggu foto dari galeri" });
  const openGallery = async () => {
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "Pakai foto dari galeri" }).click();
    await expect(waiting).toBeVisible();
    return chooser;
  };

  const cancelled = await openGallery();
  await cancelled.element().dispatchEvent("cancel");
  await expect(waiting).toBeHidden();

  await openGallery();
  await page.goBack();
  await page.waitForURL(/\/foto$/);
  await page.goForward();

  const ignored = await openGallery();
  await waiting.getByRole("button", { name: "Tutup" }).click();
  await expect(waiting).toBeHidden();
  await ignored.setFiles(SAMPLES);

  const chooser = await openGallery();
  await chooser.setFiles(SAMPLES.slice(0, 3));
  await expect(page.getByText("Kurang 1 foto lagi")).toBeVisible();
  await expect(page).toHaveURL(/kamera/);
});

test("gallery photos stay on screen until the editor opens", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.goto("/foto");
  await page.route(/\/foto\/hasil/, async (route) => {
    await held;
    await route.continue();
  });

  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Pilih dari galeri" }).click();
  await (await chooser).setFiles(SAMPLES);
  const progress = page.getByRole("dialog", { name: "Lagi nyiapin foto kamu" });
  await expect(progress.getByRole("img")).toHaveCount(4);
  await expect(progress).toContainText("Lagi buka hasilnya");

  release();
  await page.waitForURL(/hasil/);
  await expect(page.getByRole("button", { name: "Simpan" })).toBeVisible();
  await expect(progress).toBeHidden();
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

test("draw on a strip, erase it and bring it back", async ({ page }) => {
  await page.goto("/foto/kamera?frame=film");
  await fromGallery(page);
  await page.waitForURL(/hasil/);
  await page.getByRole("tab", { name: "Coret" }).click();
  const area = page.getByRole("img", { name: "Area coretan" });
  const lines = area.locator("path");
  const box = (await page.locator('canvas[aria-label="Pratinjau strip foto"]').boundingBox())!;
  const y = Math.max(box.y, 0) + 160;

  await page.getByRole("button", { name: "Spidol" }).click();
  await page.mouse.move(box.x + 20, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 110, y, { steps: 8 });
  await page.mouse.up();
  await expect(lines).toHaveCount(1);

  await page.getByRole("button", { name: "Penghapus" }).click();
  const line = (await lines.boundingBox())!;
  expect(line.width).toBeGreaterThan(85);
  expect(line.height).toBeLessThan(15);
  await page.mouse.click(line.x + line.width / 2, line.y + line.height / 2);
  await expect(lines).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(lines).toHaveCount(1);

  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.locator("svg path[stroke='#DB1514'][fill='none']")).toHaveCount(1);
});

test("a quick flick keeps its full length", async ({ page }) => {
  await page.goto("/foto/kamera?frame=film");
  await fromGallery(page);
  await page.waitForURL(/hasil/);
  await page.getByRole("tab", { name: "Coret" }).click();
  await page.getByRole("button", { name: "Spidol" }).click();
  const area = page.getByRole("img", { name: "Area coretan" });
  const box = (await area.boundingBox())!;
  const [x, y] = [box.x + 20, Math.max(box.y, 0) + 160];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await area.evaluate(
    (svg, [x, y]) => {
      const send = (type: string, clientX: number) =>
        svg.dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX, clientY: y, bubbles: true }));
      for (const step of [30, 60, 90]) send("pointermove", x + step);
      send("pointerup", x + 90);
    },
    [x, y],
  );
  await page.mouse.up();
  expect((await area.locator("path").boundingBox())!.width).toBeGreaterThan(85);
});

test("every camera button fits on a small laptop", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones have their own layout");
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/foto/kamera?frame=bunga");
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

test("a text idea lands on the strip", async ({ page }) => {
  await page.goto("/frame/ultah");
  const idea = page.getByRole("button", { name: /^BAPAK/ });
  await idea.click();
  await expect(idea).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Yang ulang tahun")).toHaveValue("BAPAK");
  await expect(page.locator("main canvas")).toBeInViewport();
});

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const HALAMAN = [
  "/",
  "/foto",
  "/foto/kamera",
  "/frame",
  "/frame/bukber",
  "/frame/buat",
  "/sebelahan",
  "/sebelahan/foto",
  "/hajatan",
  "/hajatan/buat",
  "/photobox-online",
  "/photobooth-ldr",
  "/riwayat",
  "/bantuan",
  "/privasi",
  "/ketentuan",
];

for (const alamat of HALAMAN) {
  test(`halaman ${alamat} rapi`, async ({ page }) => {
    const galat: string[] = [];
    page.on("console", (m) => m.type() === "error" && galat.push(m.text()));
    page.on("pageerror", (e) => galat.push(String(e)));

    const jawaban = await page.goto(alamat, { waitUntil: "networkidle" });
    expect(jawaban?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);

    const lebih = () =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(await lebih()).toBe(0);
    if (page.viewportSize()!.width < 500) {
      await page.setViewportSize({ width: 320, height: 568 });
      expect(await lebih()).toBe(0);
    }

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
    expect(galat).toEqual([]);
  });
}

test("alamat ngawur diarahkan dengan baik", async ({ page }) => {
  const jawaban = await page.goto("/tidak-ada");
  expect(jawaban?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Mulai foto" })).toBeVisible();
});

test("halaman bengkel tidak ikut terbit", async ({ request }) => {
  for (const x of ["/alat/seni", "/alat/contoh"]) expect((await request.get(x)).status()).toBe(404);
});

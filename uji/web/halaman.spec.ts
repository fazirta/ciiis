import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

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

const pelanggaran = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes[0].target}`);
};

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

    expect(await pelanggaran(page)).toEqual([]);
    expect(galat).toEqual([]);
  });
}

for (const alamat of ["/", "/sebelahan", "/frame/bukber", "/photobox-online", "/photobooth-ldr"]) {
  test(`halaman ${alamat} terbaca di latar biru`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("ciiis-latar", "genap"));
    await page.goto(alamat, { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-latar", "genap");
    expect(await pelanggaran(page)).toEqual([]);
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

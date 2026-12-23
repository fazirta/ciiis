import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { dariGaleri, unduh } from "./bantu";

const rapi = async (page: Page) => {
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter((a) => a instanceof CSSTransition)
        .map((a) => a.finished),
    ),
  );
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
};

test("dari membuat acara sampai strip tamu masuk album", async ({ page, browser }) => {
  await page.goto("/hajatan/buat");
  await page.getByLabel("Nama acara").first().fill("Sinta & Bagas");
  await page.getByLabel("Tempat dan tanggal").first().fill("Semarang, 6 Februari 2027");
  await page.getByRole("button", { name: "Buat acara" }).click();
  await page.waitForURL(/\/h\/[a-z2-9]{8}\/kelola#/);
  const kelola = page.url();
  const kartu = await unduh(page, "PDF isi 4 kartu");
  expect(kartu.isi.subarray(0, 8).toString()).toBe("%PDF-1.4");
  await rapi(page);

  const tamu = await (await browser.newContext()).newPage();
  await tamu.goto(kelola.split("/kelola")[0]);
  await expect(tamu.getByRole("heading", { level: 1 })).toContainText("Sinta & Bagas");
  await rapi(tamu);
  await tamu.getByRole("button", { name: "Mulai foto" }).click();
  await dariGaleri(tamu, 3);
  await tamu.waitForURL(/hasil/);
  await tamu.getByRole("button", { name: "Kirim ke album" }).click();
  await tamu.getByLabel("Nama kamu").fill("Bude Wati");
  await tamu.getByLabel("Ucapan").fill("Akhirnya sah juga!");
  await tamu.getByRole("button", { name: "Setuju, kirim ke album" }).click();
  await expect(tamu.getByText("Udah masuk album!")).toBeVisible({ timeout: 20_000 });

  await page.getByRole("button", { name: "Album" }).click();
  await page.reload();
  const strip = page.getByRole("button", { name: /Buka strip Bude Wati/ });
  await expect(strip).toBeVisible();
  await rapi(page);
  await page.getByRole("button", { name: "Layar besar" }).click();
  await rapi(page);
  await page.getByRole("button", { name: "Pengaturan" }).click();
  await rapi(page);

  await page.getByRole("button", { name: "Album" }).click();
  await strip.click();
  await page.getByRole("button", { name: "Sembunyikan" }).click();
  await tamu.goto(kelola.split("/kelola")[0]);
  await expect(tamu.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(tamu.getByRole("button", { name: /Buka strip/ })).toHaveCount(0);
});

test("halaman admin tertutup tanpa kuncinya", async ({ page, request }) => {
  const { acara } = await (
    await request.post("/api/h", {
      data: { nama: "Uji", keterangan: "", frame: "ultah", warna: "", isian: {} },
    })
  ).json();
  await page.goto(`/h/${acara.id}/kelola#ngawur`);
  await expect(page.getByRole("button", { name: "Hapus acara" })).toHaveCount(0);
  expect((await request.delete(`/api/h/${acara.id}`, { headers: { "x-kunci": "ngawur" } })).status()).toBe(
    403,
  );
});

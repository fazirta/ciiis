import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { fromGallery, download } from "./helpers";

const expectAccessible = async (page: Page) => {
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

test("from creating an event to a guest strip in the album", async ({ page, browser }) => {
  await page.goto("/hajatan/buat");
  await page.getByLabel("Nama acara").first().fill("Sinta & Bagas");
  await page.getByLabel("Tempat dan tanggal").first().fill("Semarang, 6 Februari 2027");
  await page.getByRole("button", { name: "Buat acara" }).click();
  await page.waitForURL(/\/h\/[a-z2-9]{8}\/kelola#/);
  const manageUrl = page.url();
  const guestUrl = manageUrl.split("/kelola")[0];
  const card = await download(page, "PDF isi 4 kartu");
  expect(card.data.subarray(0, 8).toString()).toBe("%PDF-1.4");
  await expectAccessible(page);

  const guest = await (await browser.newContext()).newPage();
  await guest.goto(guestUrl);
  await expect(guest.getByRole("heading", { level: 1 })).toContainText("Sinta & Bagas");
  await expectAccessible(guest);
  await guest.getByRole("button", { name: "Mulai foto" }).click();
  await fromGallery(guest, 3);
  await guest.waitForURL(/hasil/);
  await guest.getByRole("button", { name: "Kirim ke album" }).click();
  await guest.getByLabel("Nama kamu").fill("Bude Wati");
  await guest.getByLabel("Ucapan").fill("Akhirnya sah juga!");
  await guest.getByRole("button", { name: "Setuju, kirim ke album" }).click();
  await expect(guest.getByText("Udah masuk album!")).toBeVisible({ timeout: 20_000 });

  await page.getByRole("button", { name: "Album" }).click();
  await page.reload();
  const strip = page.getByRole("button", { name: /Buka strip Bude Wati/ });
  await expect(strip).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Layar besar" }).click();
  await expectAccessible(page);
  await page.getByRole("button", { name: "Pengaturan" }).click();
  await expectAccessible(page);

  await page.getByRole("button", { name: "Album" }).click();
  await strip.click();
  await page.getByRole("button", { name: "Sembunyikan" }).click();
  await expect(page.getByText("Foto disembunyikan dari tamu dan layar besar.")).toBeVisible();
  const otherGuest = await (await browser.newContext()).newPage();
  await otherGuest.goto(guestUrl, { waitUntil: "networkidle" });
  await expect(otherGuest.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(otherGuest.getByRole("button", { name: /Buka strip/ })).toHaveCount(0);

  await guest.goto(guestUrl);
  await guest.getByRole("button", { name: /Buka strip/ }).click();
  await guest.getByRole("button", { name: "Hapus dari album" }).click();
  await expect(guest.getByText("Foto kamu udah dihapus dari album.")).toBeVisible();
  await expect(guest.getByRole("button", { name: /Buka strip/ })).toHaveCount(0);
});

test("the admin page needs its key", async ({ page, request }) => {
  const { event } = await (
    await request.post("/api/events", {
      data: { name: "Test", details: "", frame: "ultah", color: "", texts: {} },
    })
  ).json();
  await page.goto(`/h/${event.id}/kelola#wrong`);
  await expect(page.getByRole("button", { name: "Hapus acara" })).toHaveCount(0);
  expect((await request.delete(`/api/events/${event.id}`, { headers: { "x-key": "wrong" } })).status()).toBe(
    403,
  );
});

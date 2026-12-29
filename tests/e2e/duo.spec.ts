import { expect, test, type Page } from "@playwright/test";
import { fromGallery } from "./helpers";

async function sendFirstHalf(page: Page) {
  await page.goto("/sebelahan/foto?theme=payung");
  await fromGallery(page);
  await page.getByLabel("Nama atau kota kamu").fill("Rani");
  await page.getByRole("button", { name: "Kirim ke dia" }).click();
  await page.waitForURL(/\/s\/[a-z2-9]{10}#/);
}

test("two people fill one strip through a link", async ({ page, browser }) => {
  await sendFirstHalf(page);
  const link = page.url();

  const friend = await (await browser.newContext()).newPage();
  const requests: string[] = [];
  friend.on("request", (r) => requests.push(r.url() + JSON.stringify(r.headers())));
  await friend.goto(link);
  await expect(friend.getByRole("heading", { name: /Rani udah foto/ })).toBeVisible();
  await friend.getByRole("button", { name: "Mulai foto" }).click();
  await fromGallery(friend);
  await friend.getByLabel("Nama atau kota kamu").fill("Dimas");
  await friend.getByRole("button", { name: "Gabungkan foto" }).click();
  await expect(friend.getByRole("button", { name: "Edit dan simpan" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("button", { name: "Edit dan simpan" })).toBeVisible({ timeout: 15_000 });
  expect(requests.join("\n")).not.toContain(link.split("#")[1]);

  await page.getByRole("button", { name: "Hapus foto dari server" }).click();
  await page.getByRole("button", { name: "Ya, hapus" }).click();
  await expect(page.getByText("Foto nggak ditemukan")).toBeVisible();
  await friend.reload();
  await expect(friend.getByText("Foto nggak ditemukan")).toBeVisible();
});

test("a bad connection doesn't lose the link", async ({ page }) => {
  const uploads: number[] = [];
  await page.route(/duos(\/|%2F)[a-z2-9]{10}(\/|%2F)a/, (route) => {
    uploads.push(uploads.length ? 200 : 500);
    return uploads.length === 1 ? route.fulfill({ status: 500 }) : route.continue();
  });
  await sendFirstHalf(page);
  await expect(page.getByText("Sekarang giliran dia")).toBeVisible();
  expect(uploads.slice(0, 2)).toEqual([500, 200]);

  await page.route("**/api/duos/*", (route) => route.abort());
  await page.reload();
  await expect(page.getByText("Fotonya belum bisa dibuka")).toBeVisible({ timeout: 10_000 });
  await page.unroute("**/api/duos/*");
  await page.getByRole("button", { name: "Coba lagi" }).click();
  await expect(page.getByText("Sekarang giliran dia")).toBeVisible();
});

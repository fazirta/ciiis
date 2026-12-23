import { expect, test } from "@playwright/test";
import { dariGaleri } from "./bantu";

test("dua orang mengisi satu strip lewat link", async ({ page, browser }) => {
  await page.goto("/sebelahan/foto?naskah=payung");
  await dariGaleri(page);
  await page.getByLabel("Nama atau kota kamu").fill("Rani");
  await page.getByRole("button", { name: "Kirim ke dia" }).click();
  await page.waitForURL(/\/s\/[a-z2-9]{10}#/);
  const tautan = page.url();

  const teman = await (await browser.newContext()).newPage();
  const kiriman: string[] = [];
  teman.on("request", (r) => kiriman.push(r.url() + JSON.stringify(r.headers())));
  await teman.goto(tautan);
  await expect(teman.getByRole("heading", { name: /Rani udah foto/ })).toBeVisible();
  await teman.getByRole("button", { name: "Mulai foto" }).click();
  await dariGaleri(teman);
  await teman.getByLabel("Nama atau kota kamu").fill("Dimas");
  await teman.getByRole("button", { name: "Gabungkan foto" }).click();
  await expect(teman.getByRole("button", { name: "Edit dan simpan" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("button", { name: "Edit dan simpan" })).toBeVisible({ timeout: 15_000 });
  expect(kiriman.join("\n")).not.toContain(tautan.split("#")[1]);

  await page.getByRole("button", { name: "Hapus foto dari server" }).click();
  await page.getByRole("button", { name: "Ya, hapus" }).click();
  await expect(page.getByText("Foto nggak ditemukan")).toBeVisible();
  await teman.reload();
  await expect(teman.getByText("Foto nggak ditemukan")).toBeVisible();
});

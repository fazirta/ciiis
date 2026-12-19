import { expect, test } from "@playwright/test";
import { dariGaleri } from "./bantu";

test("dua orang mengisi satu strip lewat tautan", async ({ page, browser }) => {
  await page.goto("/sebelahan/foto?naskah=payung");
  await dariGaleri(page);
  await page.getByLabel("Nama atau kotamu").fill("Rani");
  await page.getByRole("button", { name: "Kirim ke dia" }).click();
  await page.waitForURL(/\/s\/[a-z2-9]{10}#/);
  const tautan = page.url();

  const teman = await (await browser.newContext()).newPage();
  const kiriman: string[] = [];
  teman.on("request", (r) => kiriman.push(r.url() + JSON.stringify(r.headers())));
  await teman.goto(tautan);
  await expect(teman.getByRole("heading", { name: /Rani sudah foto/ })).toBeVisible();
  await teman.getByRole("button", { name: "Mulai foto" }).click();
  await dariGaleri(teman);
  await teman.getByLabel("Nama atau kotamu").fill("Dimas");
  await teman.getByRole("button", { name: "Sambungkan" }).click();
  await expect(teman.getByRole("button", { name: "Hias dan simpan" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("button", { name: "Hias dan simpan" })).toBeVisible({ timeout: 15_000 });
  expect(kiriman.join("\n")).not.toContain(tautan.split("#")[1]);

  await page.getByRole("button", { name: "Hapus dari server sekarang" }).click();
  await page.getByRole("button", { name: "Ya, hapus sekarang" }).click();
  await expect(page.getByText("Fotonya tidak ada di sini.")).toBeVisible();
  await teman.reload();
  await expect(teman.getByText("Fotonya tidak ada di sini.")).toBeVisible();
});

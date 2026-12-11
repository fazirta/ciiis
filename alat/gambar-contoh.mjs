import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";

const alamat = process.argv[2] ?? "http://localhost:3000";
const peramban = await chromium.launch({ args: ["--font-render-hinting=none"] });
const halaman = await peramban.newPage();
await halaman.goto(`${alamat}/alat/contoh`, { waitUntil: "networkidle" });
await halaman.waitForFunction(() => "daftarContoh" in window);

for (const berkas of await halaman.evaluate(() => window.daftarContoh)) {
  const data = await halaman.evaluate((k) => window.buatContoh(k), berkas);
  const isi = Buffer.from(data.slice(data.indexOf(",") + 1), "base64");
  await mkdir(dirname(berkas), { recursive: true });
  await writeFile(berkas, isi);
  console.log(berkas, `${Math.round(isi.length / 1024)} KB`);
}
await peramban.close();

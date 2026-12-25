import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";

const url = process.argv[2] ?? "http://localhost:3000";
const browser = await chromium.launch({ args: ["--font-render-hinting=none"] });
const page = await browser.newPage();
await page.goto(`${url}/dev/samples`, { waitUntil: "networkidle" });
await page.waitForFunction(() => "sampleIds" in window);

for (const file of await page.evaluate(() => window.sampleIds)) {
  const dataUrl = await page.evaluate((id) => window.makeSample(id), file);
  const image = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, image);
  console.log(file, `${Math.round(image.length / 1024)} KB`);
}
await browser.close();

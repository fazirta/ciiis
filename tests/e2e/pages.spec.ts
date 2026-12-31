import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const PAGES = [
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
  "/photobooth-bukber",
  "/photobooth-wisuda",
  "/photobooth-ulang-tahun",
  "/photobooth-nikahan",
  "/photobox-online",
  "/photobooth-ldr",
  "/riwayat",
  "/bantuan",
  "/privasi",
  "/ketentuan",
];

const a11yIssues = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes[0].target}`);
};

for (const url of PAGES) {
  test(`${url} looks right`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));

    const response = await page.goto(url, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);

    const overflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(await overflow()).toBe(0);
    if (page.viewportSize()!.width < 500) {
      await page.setViewportSize({ width: 320, height: 568 });
      expect(await overflow()).toBe(0);
    }

    expect(await a11yIssues(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

for (const url of [
  "/",
  "/sebelahan",
  "/frame/bukber",
  "/photobooth-wisuda",
  "/photobooth-ulang-tahun",
  "/photobox-online",
  "/photobooth-ldr",
]) {
  test(`${url} is readable on blue`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("ciiis-backdrop", "blue"));
    await page.goto(url, { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-backdrop", "blue");
    expect(await a11yIssues(page)).toEqual([]);
  });
}

test("unknown addresses get a 404", async ({ page }) => {
  const response = await page.goto("/nope");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Mulai foto" })).toBeVisible();
});

test("pages in the sitemap name themselves as canonical", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(paths.length).toBeGreaterThan(10);
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    expect(canonical && new URL(canonical).pathname, path).toBe(path);
  }
});

test("search engines can load the site icon", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const icons = [...html.matchAll(/<link rel="icon" href="([^"]+)"/g)].map((m) => m[1]);
  expect(icons).toHaveLength(2);
  for (const url of ["/favicon.ico", ...icons])
    expect((await request.get(url)).headers()["content-type"], url).toMatch(/^image\//);
});

test("the terms link to the open source licenses", async ({ request }) => {
  expect(await (await request.get("/licenses.txt")).text()).toContain("github.com/Vanilagy/mediabunny");
});

test("dev pages are not published", async ({ request }) => {
  for (const url of ["/dev/art", "/dev/samples"]) expect((await request.get(url)).status()).toBe(404);
});

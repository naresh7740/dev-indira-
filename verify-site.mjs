import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import sharp from "sharp";
import { initial, slug } from "./src/data/site.ts";
const files = fs.readdirSync("public").filter((x) => /\.(svg|webp)$/.test(x));
for (const f of files) {
  const buf = fs.readFileSync("public/" + f);
  assert.ok(fs.readFileSync("dist/" + f).equals(buf));
  const im = sharp(buf);
  const { width, height } = await im.metadata();
  if (/^(item|p\d)/.test(f)) assert.ok(width === height && width >= 1000, f);
  if (f.endsWith(".webp")) await im.resize(36).png().toBuffer();
}
assert.equal(initial.products.length, 87);
assert.equal(new Set(initial.products.map((p) => p.id)).size, 87);
for (const p of initial.products) assert(files.includes(p.image.slice(1)));
const b = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const ctx = await b.newContext({
    baseURL: process.env.BASE_URL || "http://localhost:5173",
    reducedMotion: "reduce",
  });
  const errors = [];
  ctx.on("page", (p) => {
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("ERR_BLOCKED_BY_CLIENT"))
        errors.push(m.text());
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
  });
  await ctx.route("https://**/*", (r) =>
    r.fulfill({ status: 200, body: "", contentType: "text/html" }),
  );
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  await page.goto("/");
  await page.waitForSelector(".scene");
  await page.evaluate(async (names) => {
    for (const name of names) {
      const img = new Image();
      img.src = "/" + name;
      await img.decode();
      if (!img.naturalWidth || !img.naturalHeight) throw Error(name);
    }
  }, files);
  console.log(files.length, "production assets matched and decoded");
  for (const width of [1440, 820, 390]) {
    await page.setViewportSize({ width, height: 945 });
    await page.evaluate(() => document.fonts.ready);
    for (let i = 0; i < 3; i++) {
      await page.click(".pager .dot:nth-child(" + (i + 2) + ")");
      await page.waitForSelector(
        '.swiper-slide-active img[src="/banner' + i + '.webp"]',
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        ),
        false,
      );
      if (!i)
        await page.screenshot({
          path: "node_modules/updated" + width + ".jpg",
        });
    }
  }
  await page.click(".hamb");
  await page.click('nav a[href="/gallery"]');
  await page.locator(".photoGrid button").first().click();
  for (let i = 1; i < 9; i++) {
    await page.keyboard.press("ArrowRight");
    await page.waitForFunction(
      (n) =>
        document.querySelector("dialog[open]").textContent.includes(n + " /"),
      i + 1,
    );
  }
  await page.keyboard.press("Escape");
  await page.goto("/products");
  for (const [width, count] of [
    [390, 2],
    [820, 3],
    [1440, 4],
  ]) {
    await page.setViewportSize({ width, height: 950 });
    await page.waitForSelector("article");
    assert.equal(
      await page
        .locator(".cards")
        .first()
        .evaluate(
          (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
        ),
      count,
    );
  }
  await page.locator(".peek").first().click();
  await page.waitForSelector("dialog[open] h3");
  await page.click("dialog[open] button");
  await page.click("button[aria-label=List]");
  await page.waitForSelector(".rows");
  await page.click("button[aria-label=Grid]");
  await page.selectOption("[aria-label=Sort]", "name");
  await page.selectOption("[aria-label=Price]", "low");
  await page.getByText("No products found").waitFor();
  await page.selectOption("[aria-label=Price]", "quote");
  await page.fill(".search input", "Ball Pens");
  await page.click(".search aside a");
  await page.click(".zoom");
  await page.waitForSelector(".zoom .scale-150");
  await page.goto("/contact", { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".panel");
  assert.ok(await page.locator(".panel").evaluate((f) => !f.checkValidity()));
  await page.fill('[name="Full Name"]', "Local test");
  await page.fill('[name="Mobile Number"]', "9888888888");
  await page.fill("textarea", "Local sample");
  await page.click(".panel button");
  await page.waitForFunction(() =>
    localStorage.inbox?.includes("Local sample"),
  );
  await page.goto("/products");
  for (const p of initial.products) {
    await page.fill(".filters input", p.name);
    const link = page
      .locator('article a[href="/product/' + p.id + '"]')
      .first();
    await link.click();
    await page.waitForSelector(".zoom img");
    assert.equal(await page.locator(".zoom img").getAttribute("src"), p.image);
    await page.locator(".zoom img").evaluate((im) => im.decode());
    await page.click('header nav a[href="/products"]');
  }
  console.log(
    "All product details, filters, gallery, slides, grid, zoom and contact checks completed",
  );
  assert.deepEqual([...new Set(errors)], []);
} finally {
  await b.close();
}

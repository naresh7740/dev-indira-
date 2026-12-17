import { chromium } from "playwright";
import fs from "node:fs";
import sharp from "sharp";
import assert from "node:assert/strict";
const photos = JSON.parse(fs.readFileSync("photos.json"));
const expected = new Set(photos.map((x) => x.path.slice(6)));
assert.equal(expected.size, 65);
for (const { path, width, height, bytes } of photos) {
  assert.equal(fs.statSync(path).size, bytes);
  const image = sharp(path);
  const meta = await image.metadata();
  assert.deepEqual([meta.width, meta.height], [width, height]);
  await image.resize(30).toBuffer();
}
const browser = await chromium.launch({ channel: "msedge" });
try {
  const errors = [];
  await Promise.all(
    [1440, 390, 820].map(async (width) => {
      const page = await browser.newPage({
        baseURL: process.env.BASE_URL || "http://localhost:5173",
        viewport: { width, height: 900 },
        reducedMotion: "reduce",
        deviceScaleFactor: width === 390 ? 1 : 0.6,
      });
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      await page.route("https://**/*", (r) => r.abort());
      page.setDefaultTimeout(15000);
      for (const path of ["/", "/products", "/gallery", "/about", "/contact"]) {
        await page.goto(path, { waitUntil: "domcontentloaded" });
        await page.waitForSelector(path === "/" ? ".stage img" : "main");
        await page.evaluate(() => document.fonts.ready);
        const images = await page.evaluate(async () =>
          Promise.all(
            [...document.images].map(async (im) => {
              im.loading = "eager";
              await im.decode();
              return new URL(im.src).pathname;
            }),
          ),
        );
        images.forEach((i) => expected.delete(i));
        if (
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth + 1,
          )
        )
          errors.push(width + path);
        if (path === "/") {
          await page.waitForTimeout(1600);
          await page.screenshot({ path: "node_modules/home" + width + ".jpg" });
          const active = () =>
            page.locator(".stage .swiper-slide-active img").getAttribute("src");
          const before = await active();
          if (width > 800) {
            await page.click(".nextHero");
            await page.waitForTimeout(500);
            assert.notEqual(await active(), before);
          }
        }
        if (path === "/gallery") {
          await page.locator(".photoGrid button").first().click();
          await page.keyboard.press("ArrowRight");
          assert.match(
            await page.locator("dialog img").getAttribute("src"),
            /shop-2/,
          );
          await page.keyboard.press("Escape");
        }
        if (width === 1440 && path !== "/") {
          await page.screenshot({
            path: "node_modules/site" + path.slice(1) + ".jpg",
          });
        }
        console.log(width, path, images.length);
      }
    }),
  );
  console.log("Missing", expected, "Errors", errors);
  assert.deepEqual(errors, []);
  assert.equal(expected.size, 0);
} finally {
  await browser.close();
}


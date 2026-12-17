import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    baseURL: process.env.BASE_URL || "http://localhost:5173",
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await p.route("https://**/*", (r) => r.fulfill({ status: 200, body: "" }));
  p.setDefaultTimeout(12000);
  await p.goto("/");
  for (const width of [320, 390, 768, 1024, 1152, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    for (const url of ["/products", "/gallery", "/about", "/contact", "/"]) {
      if (width <= 1080) {
        await p.click('.hamb[aria-expanded="false"]');
        await p.waitForSelector("#primary-menu.open");
      }
      await p.click('header nav a[href="' + url + '"]');
      await p.waitForURL(url);
      await p.waitForSelector('header nav a.active[href="' + url + '"]', {
        state: "attached",
      });
      await p.waitForSelector(url === "/" ? ".scene" : "main");
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((el) => {
            el.loading = "eager";
            return el.decode();
          }),
        );
      });
      const layout = await p.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        logo: document.querySelector("header .brand img").naturalWidth,
        footer: document.querySelector("footer .brand img").naturalWidth,
      }));
      assert.ok(
        layout.width <= width + 1 && layout.logo > 0 && layout.footer > 0,
        JSON.stringify({ url, width, layout }),
      );
    }
    console.log(width, "navigation, header, footer and image checks passed");
  }
  await p.click("header .quote");
  await p.waitForURL("/quote");
  await p.click("header .cart");
  await p.waitForURL("/cart");
  await p.click("header .brand");
  await p.waitForURL("/");
  for (const url of ["/privacy", "/terms", "/admin"]) {
    await p.click('footer a[href="' + url + '"]');
    await p.waitForURL(url);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}

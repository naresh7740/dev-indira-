import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage({ baseURL: "http://localhost:5173" });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", (e) => {
    console.log(e);
    errors.push(e);
  });
  await page.route("https://**/*", (r) => r.abort());
  for (const width of [1440, 820, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("h1");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({ path: "node_modules/view" + width + ".jpg" });
    for (const path of [
      "/",
      "/gallery","/about",
      "/products",
      "/products/housekeeping",
      "/products/disposables",
      "/products/stationery",
      "/product/ball-pens",
      "/quote",
      "/cart",
      "/contact",
      "/privacy",
      "/terms",
      "/admin",
      "/unknown",
    ]) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("footer");
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        )
      )
        errors.push(width + path);
    }
    console.log(width, errors);
  }
  await page.goto("/product/ball-pens");
  await page.getByText("Add to Cart", { exact: true }).click();
  await page.reload();
  await page.locator(".basket").waitFor();
  await page.fill('[name="Full Name"]', "Test A & B");
  await page.fill('[name="Mobile Number"]', "9000000000");
  await page.evaluate(() => {
    window.open = (url) => (window.draft = url);
  });
  await page.click("#wa");
  assert.match(
    await page.evaluate(() => decodeURIComponent(window.draft)),
    /Ball Pens/,
  );
  await page.getByText("Save demo enquiry").click();
  await page.goto("/admin");
  await page.getByText("Open local demo").click();
  await page.getByText("Enquiries", { exact: true }).click();
  await page.getByText(/Test A & B/).waitFor();

  await page.goto("/");
  for (const value of ["1", "2"]) {
    await page.selectOption(".strip select", value);
    await page.reload();
    await page.waitForSelector("h1");
    assert.ok(!(await page.innerText("h1")).includes("Workplace"));
  }
  assert.deepEqual(errors, []);
  console.log("Passed");
} finally {
  await browser.close();
}

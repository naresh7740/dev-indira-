import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({ baseURL: "http://localhost:5173" });
  page.setDefaultTimeout(12000);
  page.on("dialog", (d) => d.accept());
  page.on("pageerror", console.error);
  const click = (label) =>
    page.getByRole("button", { name: label, exact: true }).first().click();
  await page.goto("/admin");
  await click("Open local demo");
  await click("Add product");
  for (const [k, v] of Object.entries({
    name: "Test paper",
    description: "Test description",
    code: "TEST-001",
    price: "12.25",
    moq: "3",
  }))
    await page.fill('input[name="' + k + '"]', v);
  await click("Save product");
  const testRow = page.locator(".basket").filter({hasText:"Test paper"});
  await testRow.getByText(/Photo needs owner review/).waitFor();
  await click("Edit");
  await page.fill("input[name=price]", "16.50");
  await click("Save product");
  await testRow.waitFor();
  await page.goto("/product/test-paper");
  await click("Add to Cart");
  await page.getByText(/49.50/).waitFor();
  await page.goto("/admin");
  await click("Open local demo");
  await click("Delete");
  await page.waitForSelector("text=87 products");
  await click("Categories");
  await page.locator("[name=category]").last().fill("Test category");
  await click("Add category");
  await page.waitForSelector("text=4 categories");
  await click("Company");
  await page.fill("input[name=person]", "Sample person");
  await click("Save company");
  await page.goto("/contact", { waitUntil: "domcontentloaded" });
  await page
    .locator(".info")
    .getByText("Sample person", { exact: false })
    .waitFor();
  assert.equal(
    await page.locator("h3").first().innerText(),
    "DEV INDRA ENTERPRISES",
  );
  console.log("Admin editing checks passed");
} finally {
  await browser.close();
}

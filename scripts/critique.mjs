import { chromium } from "playwright";
import fs from "node:fs";

const out = "C:/Users/Admin/AppData/Local/Temp/opencode/sarthi-qa";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();

async function shot(path, selector, name, viewport = { width: 1440, height: 960 }, action) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  await page.goto(`http://localhost:4321${path}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  if (action) await action(page);
  const el = page.locator(selector).first();
  await el.scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  await el.screenshot({ path: `${out}/${name}.png` });
  await page.close();
}

await shot("/", ".hero", "hero-desktop");
await shot("/", ".handoff", "handoff-desktop");
await shot("/", "#service-record", "record-desktop");
await shot("/", "#evidence", "evidence-desktop");
await shot("/", "#service-record", "record-desktop-day90", { width: 1440, height: 960 }, async (page) => {
  await page.locator('[data-record-tab][data-day="3"]').click();
  await page.waitForTimeout(500);
});
await shot("/", "#service-record", "record-mobile", { width: 390, height: 844 });
await shot("/", "#evidence", "evidence-mobile", { width: 390, height: 844 });
await shot("/services", "#build", "services-build");
await shot("/services", "#how", "services-how");
await shot("/studio", ".studio-name", "studio-name");
await shot("/studio", ".studio-quote", "studio-quote");
await shot("/contact", "#brief", "contact-form");
await shot("/contact", "#brief", "contact-form-ready", { width: 1440, height: 960 }, async (page) => {
  await page.locator("#brief-name").fill("Test Person");
  await page.locator("#brief-email").fill("test@example.com");
  await page.locator("#brief-project").fill("A small internal tool for tracking field service requests.");
  await page.locator('input[name="stage"][value="live"]').check();
  await page.locator('[data-brief-form] button[type="submit"]').click();
  await page.waitForTimeout(500);
});
await shot("/", ".menu__panel", "menu-mobile", { width: 390, height: 844 }, async (page) => {
  await page.locator("[data-menu] summary").click();
  await page.waitForTimeout(500);
});

await browser.close();

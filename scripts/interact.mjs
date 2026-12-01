import { chromium } from "playwright";

const out = "C:/Users/Admin/AppData/Local/Temp/opencode/sarthi-qa";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

await page.goto("http://localhost:4321/", { waitUntil: "networkidle" });
await page.locator('a[href="#service-record"]').click();
await page.waitForTimeout(800);
console.log(
  "after anchor",
  await page.evaluate(() => ({
    scrollY,
    header: document.querySelector(".site-header")?.getBoundingClientRect().toJSON(),
    record: document.querySelector("#service-record")?.getBoundingClientRect().toJSON(),
    title: document.querySelector("#service-record h2")?.getBoundingClientRect().toJSON(),
  })),
);
await page.screenshot({ path: `${out}/anchor-record-viewport.png` });

await page.goto("http://localhost:4321/", { waitUntil: "networkidle" });
await page.locator("[data-menu] summary").click();
await page.waitForTimeout(500);
console.log(
  "menu",
  await page.evaluate(() => ({
    open: document.querySelector("[data-menu]")?.hasAttribute("open"),
    header: document.querySelector(".site-header")?.getBoundingClientRect().toJSON(),
    summary: document.querySelector("[data-menu] summary")?.getBoundingClientRect().toJSON(),
    panel: document.querySelector(".menu__panel")?.getBoundingClientRect().toJSON(),
    active: document.activeElement?.textContent?.slice(0, 40),
    bodyOverflow: getComputedStyle(document.body).overflow,
  })),
);
await page.screenshot({ path: `${out}/menu-open-viewport.png` });

await page.keyboard.press("Escape");
await page.waitForTimeout(300);
console.log(
  "after escape",
  await page.evaluate(() => ({
    open: document.querySelector("[data-menu]")?.hasAttribute("open"),
    active: document.activeElement?.tagName,
    bodyOverflow: getComputedStyle(document.body).overflow,
  })),
);

await browser.close();

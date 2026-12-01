import { chromium } from "playwright";

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
const page = await context.newPage();
await page.goto("http://localhost:4321/contact", { waitUntil: "networkidle" });
console.log(
  "contact no-js",
  await page.evaluate(() => ({
    formAction: document.querySelector("[data-brief-form]")?.getAttribute("action"),
    formVisible: getComputedStyle(document.querySelector("[data-brief-form]")).display,
    noscript: document.querySelector("noscript")?.textContent?.trim().slice(0, 120),
    emailLink: document.querySelector('.contact-direct a[href^="mailto:"]')?.getAttribute("href"),
    cardRows: document.querySelectorAll(".work-order__row").length,
  })),
);
await page.goto("http://localhost:4321/", { waitUntil: "networkidle" });
await page.locator("[data-menu] summary").click();
await page.waitForTimeout(200);
console.log(
  "menu no-js",
  await page.evaluate(() => ({
    open: document.querySelector("[data-menu]")?.hasAttribute("open"),
    links: document.querySelectorAll(".menu__link").length,
  })),
);
await browser.close();

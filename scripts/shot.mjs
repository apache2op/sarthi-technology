import { chromium } from "playwright";
import fs from "node:fs";

const out = "C:/Users/Admin/AppData/Local/Temp/opencode/sarthi-qa";
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const pages = [
  ["home", "/"],
  ["services", "/services"],
  ["studio", "/studio"],
  ["contact", "/contact"],
  ["privacy", "/privacy"],
  ["404", "/does-not-exist"],
];

for (const [name, path] of pages) {
  for (const [device, width, height] of [
    ["desktop", 1440, 960],
    ["mobile", 390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
      reducedMotion: "no-preference",
    });
    await page.goto(`http://localhost:4321${path}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(350);
    const info = await page.evaluate(() => ({
      title: document.title,
      scrollW: document.documentElement.scrollWidth,
      innerW: innerWidth,
      scrollH: document.documentElement.scrollHeight,
      bodyText: document.body.innerText.slice(0, 200),
    }));
    console.log(name, device, JSON.stringify(info));
    await page.screenshot({ path: `${out}/${name}-${device}-viewport.png` });
    await page.screenshot({ path: `${out}/${name}-${device}-full.png`, fullPage: true });
    await page.close();
  }
}

await browser.close();

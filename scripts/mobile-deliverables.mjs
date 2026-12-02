import { chromium } from "playwright";
import fs from "node:fs";

const base = "http://localhost:4321/sarthi-technology";
const out = "D:/git/sarthi/design-handoff/mobile-audit";
const qa = "C:/Users/Admin/AppData/Local/Temp/opencode/sarthi-qa";
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();

// Footer proof and 60fps/long-task measurements.
{
  const context = await browser.newContext({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    document.querySelector(".scroll-rail")?.remove();
    document.querySelector(".skip-link")?.remove();
  });
  await page.locator(".site-footer").scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  await page.locator(".site-footer").screenshot({ path: `${out}/footer-iphone-after.png` });

  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    window.__frameTimes = [];
    window.__longTasks = 0;
    try {
      new PerformanceObserver((list) => { window.__longTasks += list.getEntries().length; }).observe({ type: "longtask", buffered: true });
    } catch {}
    const start = performance.now();
    let y = 0;
    window.__fps = new Promise((resolve) => {
      const step = (t) => {
        window.__frameTimes.push(t);
        y += 8;
        window.scrollTo(0, y);
        if (t - start < 1800) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  });
  await page.evaluate(() => window.__fps);
  console.log("fps", await page.evaluate(() => {
    const t = window.__frameTimes;
    const deltas = t.slice(1).map((time, i) => time - t[i]);
    deltas.sort((a, b) => a - b);
    const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
    return {
      frames: deltas.length,
      avgFrameMs: Number(avg.toFixed(2)),
      approxFps: Number((1000 / avg).toFixed(1)),
      p95FrameMs: Number((deltas[Math.floor(deltas.length * 0.95)] ?? 0).toFixed(2)),
      maxFrameMs: Number((deltas[deltas.length - 1] ?? 0).toFixed(2)),
      longTasks: window.__longTasks,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  }));
  await context.close();
}

// Real screen recording of scroll, menu and form focus.
{
  const context = await browser.newContext({
    viewport: { width: 430, height: 932 },
    isMobile: true,
    hasTouch: true,
    recordVideo: { dir: out, size: { width: 430, height: 932 } },
  });
  const page = await context.newPage();
  const video = page.video();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  for (const y of [520, 1100, 1800, 2600, 3600]) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y);
    await page.waitForTimeout(700);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(500);
  await page.locator("[data-menu] summary").click();
  await page.waitForTimeout(750);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  await page.goto(base + "/contact", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector(".form-shell")?.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(400);
  await page.locator("#brief-name").focus();
  await page.waitForTimeout(650);
  await page.setViewportSize({ width: 430, height: 520 });
  await page.waitForTimeout(650);
  await page.evaluate(() => document.querySelector("#brief-name")?.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(600);
  await page.close();
  await context.close();
  if (video) {
    const source = await video.path();
    fs.copyFileSync(source, `${out}/mobile-session.webm`);
    fs.rmSync(source, { force: true });
    console.log("video", fs.statSync(`${out}/mobile-session.webm`).size);
  }
}

// Frames for a short scroll/menu/form GIF.
{
  const context = await browser.newContext({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/gif-01.png` });
  for (const [i, y] of [520, 1100, 1800, 2600].entries()) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "smooth" }), y);
    await page.waitForTimeout(650);
    await page.screenshot({ path: `${out}/gif-${String(i + 2).padStart(2, "0")}.png` });
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(450);
  await page.locator("[data-menu] summary").click();
  await page.waitForTimeout(650);
  await page.screenshot({ path: `${out}/gif-06.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  await page.goto(base + "/contact", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector(".form-shell")?.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${out}/gif-07.png` });
  await page.locator("#brief-name").focus();
  await page.waitForTimeout(650);
  await page.screenshot({ path: `${out}/gif-08.png` });
  await context.close();
}

await browser.close();

// Copy before and after stills for the audit package.
for (const file of [
  "iphone-17-proxy-home.png",
  "iphone-17-proxy-form.png",
  "iphone-17-proxy-menu.png",
  "iphone-17-proxy-contact.png",
  "redmi-18-proxy-home.png",
  "redmi-18-proxy-form.png",
  "iphone-se-home.png",
  "iphone-se-form.png",
  "text-200-home.png",
  "text-200-contact.png",
]) {
  fs.copyFileSync(`${qa}/mobile-before/${file}`, `${out}/before-${file}`);
  fs.copyFileSync(`${qa}/mobile-after-release/${file}`, `${out}/after-${file}`);
}

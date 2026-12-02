import { chromium } from "playwright";

const base = "http://localhost:4321/sarthi-technology";
const browser = await chromium.launch();
const paths = ["/", "/services", "/studio", "/contact", "/privacy"];

for (const width of [430, 375, 320]) {
  const context = await browser.newContext({
    viewport: { width, height: width === 430 ? 932 : width === 375 ? 667 : 568 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  for (const path of paths) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    const result = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth - innerWidth;
      const small = [...document.querySelectorAll("a, button, summary")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.display !== "none" && s.visibility !== "hidden" && (r.width < 44 || r.height < 44);
        })
        .map((el) => ({
          text: (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30),
          w: Math.round(el.getBoundingClientRect().width),
          h: Math.round(el.getBoundingClientRect().height),
        }))
        .slice(0, 8);
      return { overflow, small };
    });
    console.log(`${width}px ${path}`, JSON.stringify(result));
  }
  await context.close();
}

// 200% text across pages, plus full contact form metrics.
{
  const context = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  for (const path of paths) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await page.waitForTimeout(250);
    const result = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      h1: (() => {
        const el = document.querySelector("h1");
        const r = el?.getBoundingClientRect();
        return r ? { font: getComputedStyle(el).fontSize, width: Math.round(r.width), height: Math.round(r.height) } : null;
      })(),
    }));
    console.log(`200% ${path}`, JSON.stringify(result));
  }

  await page.goto(base + "/contact", { waitUntil: "networkidle" });
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  await page.waitForTimeout(250);
  console.log("200% form", JSON.stringify(await page.evaluate(() => ({
    textarea: (() => {
      const el = document.querySelector("#brief-project");
      const r = el.getBoundingClientRect();
      return { h: Math.round(r.height), font: getComputedStyle(el).fontSize };
    })(),
    radios: [...document.querySelectorAll(".radio-card")].map((el) => Math.round(el.getBoundingClientRect().height)),
    columns: getComputedStyle(document.querySelector(".radio-grid")).gridTemplateColumns,
  }))));

  // Simulated soft keyboard: shrink the visual viewport and keep the focused field reachable.
  await page.goto(base + "/contact", { waitUntil: "networkidle" });
  await page.evaluate(() => { document.documentElement.style.fontSize = "100%"; document.querySelector(".form-shell")?.scrollIntoView({ block: "start" }); });
  await page.waitForTimeout(250);
  await page.locator("#brief-name").focus();
  await page.setViewportSize({ width: 375, height: 380 });
  await page.evaluate(() => document.querySelector("#brief-name")?.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(250);
  console.log("keyboard-sim", JSON.stringify(await page.evaluate(() => {
    const field = document.querySelector("#brief-name").getBoundingClientRect();
    const header = document.querySelector(".site-header").getBoundingClientRect();
    return {
      focused: document.activeElement?.id,
      field: { top: Math.round(field.top), bottom: Math.round(field.bottom) },
      headerBottom: Math.round(header.bottom),
      hiddenUnderHeader: field.top < header.bottom,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  })));
  await page.screenshot({ path: "design-handoff/mobile-audit/keyboard-sim.png" });
  await context.close();
}

await browser.close();

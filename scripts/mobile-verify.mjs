import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const base = "http://localhost:4321/sarthi-technology";
const browser = await chromium.launch();

const mobile = { viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };

// Accessibility at phone width.
for (const path of ["/", "/contact"]) {
  const context = await browser.newContext(mobile);
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: "networkidle" });
  const results = await new AxeBuilder({ page }).analyze();
  console.log(`axe mobile ${path}: ${results.violations.length} violations`);
  for (const v of results.violations) {
    console.log(`  ${v.id} (${v.impact}) x${v.nodes.length}`, v.nodes.slice(0, 3).map((n) => n.target.join(" ")));
  }
  await context.close();
}

// Reduced motion: no parallax fade, no smooth scroll surprises, native cursor.
{
  const context = await browser.newContext({ ...mobile, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(300);
  const reduced = await page.evaluate(() => ({
    fade: getComputedStyle(document.querySelector("[data-hero]")).getPropertyValue("--hero-fade").trim(),
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    cursorEnabled: document.documentElement.classList.contains("cursor-enabled"),
    follower: Boolean(document.querySelector(".cursor-follower")),
    overflow: document.documentElement.scrollWidth - innerWidth,
  }));
  console.log("reduced-motion", JSON.stringify(reduced));
  await page.screenshot({ path: "design-handoff/mobile-audit/reduced-motion-home.png" });
  await context.close();
}

// No-JS: server-rendered content and native details menu remain usable.
{
  const context = await browser.newContext({ ...mobile, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(base + "/", { waitUntil: "load" });
  const nojs = await page.evaluate(() => ({
    h1: document.querySelector("h1")?.textContent?.trim().slice(0, 50),
    menu: Boolean(document.querySelector("[data-menu]")),
    detailOpen: document.querySelector("[data-menu]")?.hasAttribute("open"),
    overflow: document.documentElement.scrollWidth - innerWidth,
  }));
  await page.locator("[data-menu] summary").click();
  await page.waitForTimeout(200);
  nojs.detailOpenAfterClick = await page.evaluate(() => document.querySelector("[data-menu]")?.hasAttribute("open"));
  nojs.menuLinkVisible = await page.locator(".menu__panel a").first().isVisible();
  console.log("no-js", JSON.stringify(nojs));
  await page.screenshot({ path: "design-handoff/mobile-audit/no-js-menu.png" });
  await context.close();
}

// Simulated notch/home-indicator insets: override the CSS variables Chromium resolves to 0.
for (const setup of [
  { name: "notch-portrait", viewport: { width: 430, height: 932 }, top: 59, bottom: 34, left: 0, right: 0 },
  { name: "notch-landscape", viewport: { width: 932, height: 430 }, top: 0, bottom: 21, left: 59, right: 59 },
]) {
  const context = await browser.newContext({ viewport: setup.viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate((inset) => {
    document.documentElement.style.setProperty("--safe-top", `${inset.top}px`);
    document.documentElement.style.setProperty("--safe-bottom", `${inset.bottom}px`);
    document.documentElement.style.setProperty("--safe-left", `${inset.left}px`);
    document.documentElement.style.setProperty("--safe-right", `${inset.right}px`);
  }, setup);
  await page.waitForTimeout(200);
  const inset = await page.evaluate(() => {
    const rect = (sel) => document.querySelector(sel)?.getBoundingClientRect().toJSON();
    const header = rect(".site-header");
    const footer = rect(".site-footer");
    const rail = rect(".scroll-rail");
    const skip = rect(".skip-link");
    return {
      header: header && { top: header.top, height: Math.round(header.height), left: header.left, right: header.right },
      footer: footer && { bottom: Math.round(footer.bottom), left: footer.left, right: footer.right },
      rail: rail && { right: Math.round(innerWidth - rail.right), top: Math.round(rail.top) },
      skip: skip && { top: Math.round(skip.top), bottom: Math.round(skip.bottom) },
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  console.log("insets", setup.name, JSON.stringify(inset));
  await page.screenshot({ path: `design-handoff/mobile-audit/insets-${setup.name}-top.png` });
  await page.locator("[data-menu] summary").click();
  await page.waitForTimeout(350);
  console.log("insets-menu", setup.name, JSON.stringify(await page.evaluate(() => {
    const header = document.querySelector(".site-header").getBoundingClientRect();
    const panel = document.querySelector(".menu__panel").getBoundingClientRect();
    const summary = document.querySelector("[data-menu] summary").getBoundingClientRect();
    return {
      header: { top: Math.round(header.top), bottom: Math.round(header.bottom) },
      panel: { top: Math.round(panel.top), bottom: Math.round(panel.bottom) },
      summary: { top: Math.round(summary.top), bottom: Math.round(summary.bottom), width: Math.round(summary.width) },
    };
  })));
  await page.screenshot({ path: `design-handoff/mobile-audit/insets-${setup.name}-menu.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `design-handoff/mobile-audit/insets-${setup.name}-footer.png` });
  await context.close();
}

// 320px narrow phone guard (smallest still-supported width) and 200% text.
for (const setup of [
  { name: "w320", width: 320, height: 568, font: "100%" },
  { name: "text200", width: 375, height: 667, font: "200%" },
]) {
  const context = await browser.newContext({ viewport: { width: setup.width, height: setup.height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  for (const path of ["/", "/contact"]) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate((font) => { document.documentElement.style.fontSize = font; }, setup.font);
    await page.waitForTimeout(250);
    const result = await page.evaluate(() => {
      const small = [...document.querySelectorAll("a, button, summary")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.display !== "none" && s.visibility !== "hidden" && (r.width < 44 || r.height < 44);
        })
        .map((el) => ({ text: (el.textContent ?? "").trim().slice(0, 28), w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) }))
        .slice(0, 12);
      const controls = [...document.querySelectorAll(".field input:not([type=radio]), .field select, .field textarea")].map((el) => ({
        tag: el.tagName,
        font: getComputedStyle(el).fontSize,
        h: Math.round(el.getBoundingClientRect().height),
      }));
      return {
        path: location.pathname,
        overflow: document.documentElement.scrollWidth - innerWidth,
        small,
        controls,
        radioCols: document.querySelector(".radio-grid") ? getComputedStyle(document.querySelector(".radio-grid")).gridTemplateColumns : null,
      };
    });
    console.log(setup.name, JSON.stringify(result));
    await page.screenshot({ path: `design-handoff/mobile-audit/${setup.name}${path === "/" ? "-home" : "-contact"}.png`, fullPage: false });
  }
  await context.close();
}

await browser.close();

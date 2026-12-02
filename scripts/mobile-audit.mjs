import { chromium } from "playwright";
import fs from "node:fs";

const base = process.argv[2] ?? "http://localhost:4321/sarthi-technology";
const prefix = process.argv[3] ?? "before";
const out = `C:/Users/Admin/AppData/Local/Temp/opencode/sarthi-qa/mobile-${prefix}`;
fs.mkdirSync(out, { recursive: true });

const devices = [
  { name: "iphone-17-proxy", width: 430, height: 932 },
  { name: "redmi-18-proxy", width: 412, height: 915 },
  { name: "iphone-se", width: 375, height: 667 },
];

const browser = await chromium.launch();

for (const device of devices) {
  const context = await browser.newContext({
    viewport: { width: device.width, height: device.height },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  const home = await page.evaluate(() => {
    const rect = (el) => el?.getBoundingClientRect();
    const smallTargets = [...document.querySelectorAll("a, button, summary")]
      .filter((el) => {
        const r = rect(el);
        if (!r || r.width === 0 || r.height === 0) return false;
        const style = getComputedStyle(el);
        return style.display !== "none" && style.visibility !== "hidden" && (r.width < 44 || r.height < 44);
      })
      .slice(0, 25)
      .map((el) => ({
        tag: el.tagName,
        text: (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40),
        w: Math.round(rect(el).width),
        h: Math.round(rect(el).height),
        cls: el.className,
      }));
    return {
      viewport: document.querySelector('meta[name="viewport"]')?.getAttribute("content"),
      coarse: matchMedia("(pointer: coarse)").matches,
      cursorEnabled: document.documentElement.classList.contains("cursor-enabled"),
      follower: Boolean(document.querySelector(".cursor-follower")),
      overflow: document.documentElement.scrollWidth - innerWidth,
      h1: (() => {
        const el = document.querySelector("h1");
        const r = rect(el);
        return el && r ? { font: getComputedStyle(el).fontSize, w: Math.round(r.width), h: Math.round(r.height) } : null;
      })(),
      chakra: (() => {
        const el = document.querySelector(".hero__chakra");
        const r = rect(el);
        return el && r ? { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) } : null;
      })(),
      smallTargets,
    };
  });
  console.log(prefix, device.name, "home", JSON.stringify(home));
  await page.screenshot({ path: `${out}/${device.name}-home.png` });

  // Mobile menu open state and target sizes.
  await page.locator("[data-menu] summary").click();
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${out}/${device.name}-menu.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);

  await page.goto(base + "/contact", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector("#brief")?.scrollIntoView());
  await page.waitForTimeout(300);

  const contact = await page.evaluate(() => {
    const rect = (el) => el?.getBoundingClientRect();
    const fields = [...document.querySelectorAll(".field input, .field textarea, .field select")].map((el) => ({
      tag: el.tagName,
      type: el.getAttribute("type"),
      font: getComputedStyle(el).fontSize,
      height: Math.round(rect(el).height),
    }));
    const radios = [...document.querySelectorAll(".radio-card")].map((el) => ({
      text: (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40),
      w: Math.round(rect(el).width),
      h: Math.round(rect(el).height),
    }));
    const smallTargets = [...document.querySelectorAll(".contact-layout a, .contact-layout button, .contact-layout summary, .footer-col a")]
      .filter((el) => {
        const r = rect(el);
        if (!r || r.width === 0 || r.height === 0) return false;
        return r.width < 44 || r.height < 44;
      })
      .slice(0, 30)
      .map((el) => ({
        text: (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 35),
        w: Math.round(rect(el).width),
        h: Math.round(rect(el).height),
        cls: el.className,
      }));
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      radioGrid: getComputedStyle(document.querySelector(".radio-grid")).gridTemplateColumns,
      textarea: (() => {
        const el = document.querySelector("#brief-project");
        const r = rect(el);
        return el && r ? { height: Math.round(r.height), resize: getComputedStyle(el).resize } : null;
      })(),
      fields,
      radios,
      smallTargets,
    };
  });
  console.log(prefix, device.name, "contact", JSON.stringify(contact));
  // The header is not part of the form comparison; hide its sticky overlay for this crop.
  await page.evaluate(() => { document.querySelector(".site-header").style.visibility = "hidden"; });
  await page.locator(".form-shell").screenshot({ path: `${out}/${device.name}-form.png` });
  await page.evaluate(() => { document.querySelector(".site-header").style.visibility = ""; });
  await page.screenshot({ path: `${out}/${device.name}-contact.png` });

  await context.close();
}

// 200% text on a narrow viewport.
{
  const context = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  await page.waitForTimeout(500);
  const text200 = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    h1: (() => { const r = document.querySelector("h1")?.getBoundingClientRect(); return r ? { w: Math.round(r.width), h: Math.round(r.height) } : null; })(),
    footerOverflow: document.querySelector(".site-footer") ? document.querySelector(".site-footer").scrollWidth - document.querySelector(".site-footer").clientWidth : null,
  }));
  console.log(prefix, "text200", JSON.stringify(text200));
  await page.screenshot({ path: `${out}/text-200-home.png` });
  await page.goto(base + "/contact", { waitUntil: "networkidle" });
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  await page.waitForTimeout(300);
  await page.locator(".form-shell").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${out}/text-200-contact.png` });
  console.log(prefix, "text200-contact", JSON.stringify(await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    fieldFonts: [...document.querySelectorAll(".field input, .field textarea, .field select")].map((el) => getComputedStyle(el).fontSize),
  }))));
  await context.close();
}

await browser.close();

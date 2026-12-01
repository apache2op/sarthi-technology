import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";

const base = "http://localhost:4321";
const out = "C:/Users/Admin/AppData/Local/Temp/opencode/sarthi-qa";
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const findings = [];
const record = (name, value) => {
  findings.push({ name, value });
  console.log(`[${name}]`, JSON.stringify(value));
};

async function newPage(options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, ...options });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const failed = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(String(err)));
  page.on("requestfailed", (req) => failed.push(`${req.method()} ${req.url()} ${req.failure()?.errorText ?? ""}`));
  return { context, page, errors: { consoleErrors, pageErrors, failed } };
}

// Page smoke, overflow, console.
for (const [path, label] of [
  ["/", "home"],
  ["/services", "services"],
  ["/studio", "studio"],
  ["/contact", "contact"],
  ["/privacy", "privacy"],
  ["/does-not-exist", "404"],
]) {
  for (const [device, width, height] of [
    ["desktop", 1440, 960],
    ["mobile", 390, 844],
  ]) {
    const { context, page, errors } = await newPage({ viewport: { width, height } });
    const response = await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const layout = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: innerWidth,
      h1: document.querySelector("h1")?.innerText ?? null,
      title: document.title,
    }));
    record(`smoke ${label} ${device}`, {
      status: response?.status(),
      ...layout,
      errors,
    });
    await context.close();
  }
}

// Internal links and external links.
{
  const { context, page } = await newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  const links = await page.evaluate(() =>
    [...document.querySelectorAll("a[href]")].map((a) => ({ href: a.href, text: a.innerText.trim().slice(0, 50) })),
  );
  const unique = [...new Map(links.map((link) => [link.href, link])).values()];
  const internal = unique.filter((link) => link.href.startsWith(base));
  const external = unique.filter((link) => /^https?:\/\//.test(link.href) && !link.href.startsWith(base));
  record("links", { internal: internal.length, external: external.map((link) => link.href) });
  await context.close();
}

// Direct links, back/forward, redirects.
{
  const { context, page } = await newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await page.locator('.site-nav__link[href="/services"]').click();
  await page.waitForLoadState("networkidle");
  const servicesUrl = page.url();
  await page.goBack({ waitUntil: "networkidle" });
  const backUrl = page.url();
  await page.goForward({ waitUntil: "networkidle" });
  const forwardUrl = page.url();
  record("history", { servicesUrl, backUrl, forwardUrl });

  await page.goto(`${base}/aboutUs`, { waitUntil: "networkidle" });
  record("redirect aboutUs", { url: page.url(), h1: await page.locator("h1").innerText().catch(() => null) });
  await page.goto(`${base}/contactUs`, { waitUntil: "networkidle" });
  record("redirect contactUs", { url: page.url(), h1: await page.locator("h1").innerText().catch(() => null) });
  const response = await page.goto(`${base}/does-not-exist`, { waitUntil: "networkidle" });
  record("404", { status: response?.status(), title: await page.title(), h1: await page.locator("h1").innerText().catch(() => null) });
  await context.close();
}

// Mobile menu.
{
  const { context, page } = await newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base, { waitUntil: "networkidle" });
  await page.locator("[data-menu] summary").click();
  await page.waitForTimeout(400);
  const open = await page.evaluate(() => ({
    open: document.querySelector("[data-menu]")?.hasAttribute("open"),
    active: document.activeElement?.textContent?.trim().slice(0, 30),
    headerVisible: (() => {
      const el = document.querySelector(".site-header");
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top === 0 && r.bottom > 0;
    })(),
    panelTop: document.querySelector(".menu__panel")?.getBoundingClientRect().top,
    mainInert: document.querySelector("main")?.hasAttribute("inert"),
    bodyOverflow: getComputedStyle(document.body).overflow,
  }));
  record("menu open", open);
  await page.screenshot({ path: `${out}/qa-menu-open.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  record("menu escape", await page.evaluate(() => ({
    open: document.querySelector("[data-menu]")?.hasAttribute("open"),
    active: document.activeElement?.tagName,
    mainInert: document.querySelector("main")?.hasAttribute("inert"),
  })));
  await context.close();
}

// Service record tabs.
{
  const { context, page } = await newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  const tab = page.locator('[data-record-tab][data-day="1"]');
  await tab.focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(150);
  const afterArrow = await page.evaluate(() => ({
    selected: document.querySelector('[data-record-tab][aria-selected="true"]')?.textContent?.trim(),
    day: document.querySelector("[data-record-day]")?.textContent,
    logVisible: [...document.querySelectorAll("[data-record-entry]")].filter((e) => !e.hasAttribute("hidden")).length,
    activeTab: document.activeElement?.textContent?.trim(),
  }));
  await page.keyboard.press("End");
  await page.waitForTimeout(150);
  const afterEnd = await page.evaluate(() => ({
    selected: document.querySelector('[data-record-tab][aria-selected="true"]')?.textContent?.trim(),
    day: document.querySelector("[data-record-day]")?.textContent,
    newParts: document.querySelectorAll("[data-part].is-new").length,
    activeRoute: document.querySelectorAll("[data-route].is-on").length,
  }));
  record("record keyboard", { afterArrow, afterEnd });
  await page.screenshot({ path: `${out}/qa-record-day1000.png` });
  await context.close();
}

// Wheel hover.
{
  const { context, page } = await newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  const stage = page.locator('[data-wheel-stage="harden"]');
  await stage.hover();
  await page.waitForTimeout(400);
  const wheelState = await page.evaluate(() => ({
    active: document.querySelector(".wheel")?.dataset.active,
    hub: document.querySelector("[data-wheel-title]")?.textContent,
    quadrant: document.querySelectorAll(".wheel__quadrant.is-active").length,
  }));
  record("wheel hover", wheelState);
  await page.screenshot({ path: `${out}/qa-wheel-hover.png` });
  await context.close();
}

// Brief form validation and success.
{
  const { context, page, errors } = await newPage({ permissions: ["clipboard-read", "clipboard-write"] });
  await page.goto(`${base}/contact`, { waitUntil: "networkidle" });
  await page.locator('[data-brief-form] button[type="submit"]').click();
  await page.waitForTimeout(300);
  const invalid = await page.evaluate(() => ({
    summaryVisible: document.querySelector("[data-error-summary]")?.classList.contains("is-visible"),
    errorCount: document.querySelectorAll(".field__error.is-visible").length,
    focusId: document.activeElement?.id,
    summaryText: document.querySelector("[data-error-summary]")?.innerText,
  }));
  record("brief invalid", { ...invalid, errors });
  await page.screenshot({ path: `${out}/qa-form-errors.png` });

  await page.locator("#brief-name").fill("Test Person");
  await page.locator("#brief-email").fill("test@example.com");
  await page.locator("#brief-phone").fill("+91 90000 00000");
  await page.locator("#brief-project").fill("A small internal tool for tracking field service requests.");
  await page.locator('input[name="stage"][value="live"]').check();
  await page.locator("#brief-timeline").selectOption("1-3");
  await page.locator('[data-brief-form] button[type="submit"]').click();
  await page.waitForTimeout(700);
  const ready = await page.evaluate(() => ({
    stamp: document.querySelector("[data-brief-stamp]")?.textContent,
    actionsVisible: document.querySelector("[data-brief-actions]")?.classList.contains("is-visible"),
    emailHref: document.querySelector("[data-brief-email]")?.getAttribute("href"),
    whatsappHref: document.querySelector("[data-brief-whatsapp]")?.getAttribute("href"),
    preview: document.querySelector('[data-preview="name"]')?.textContent,
    ref: document.querySelector("[data-brief-ref]")?.textContent,
    focusText: document.activeElement?.textContent?.trim().slice(0, 40),
  }));
  record("brief ready", { ...ready, emailHref: ready.emailHref?.slice(0, 300), whatsappHref: ready.whatsappHref?.slice(0, 200), errors });
  await page.screenshot({ path: `${out}/qa-form-ready.png`, fullPage: false });

  await page.locator("[data-brief-copy]").click();
  await page.waitForTimeout(300);
  const copied = await page.evaluate(() => document.querySelector("[data-brief-feedback]")?.textContent);
  record("brief copy", copied);

  const downloadPromise = page.waitForEvent("download").catch(() => null);
  await page.locator("[data-brief-download]").click();
  const download = await downloadPromise;
  record("brief download", download ? download.suggestedFilename() : null);

  await page.locator("[data-brief-reset]").click();
  await page.waitForTimeout(200);
  record("brief reset", await page.evaluate(() => ({
    stamp: document.querySelector("[data-brief-stamp]")?.textContent,
    actionsVisible: document.querySelector("[data-brief-actions]")?.classList.contains("is-visible"),
    name: document.querySelector("#brief-name")?.value,
  })));
  await context.close();
}

// Cookies / third-party / reduced motion / no-js.
{
  const { context, page } = await newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  const cookies = await context.cookies();
  const thirdParty = await page.evaluate(() =>
    performance.getEntriesByType("resource").map((e) => e.name).filter((name) => name.startsWith("http") && !name.startsWith(location.origin)),
  );
  record("privacy", { cookies: cookies.length, thirdParty });
  await context.close();
}

{
  const { context, page } = await newPage({ reducedMotion: "reduce" });
  await page.goto(base, { waitUntil: "networkidle" });
  const reduced = await page.evaluate(() => ({
    reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
    playDisplay: getComputedStyle(document.querySelector("[data-record-play]")).display,
    wheelTransition: getComputedStyle(document.querySelector(".wheel__spoke")).transitionDuration,
    h1Visible: !!document.querySelector("h1")?.getBoundingClientRect().height,
  }));
  record("reduced motion", reduced);
  await context.close();
}

{
  const { context, page } = await newPage({ javaScriptEnabled: false });
  await page.goto(base, { waitUntil: "networkidle" });
  const nojs = await page.evaluate(() => ({
    h1: document.querySelector("h1")?.innerText,
    logsVisible: [...document.querySelectorAll("[data-record-entry]")].filter((e) => getComputedStyle(e).display !== "none").length,
    form: !!document.querySelector("[data-brief-form]"),
    noscriptText: document.querySelector("noscript")?.textContent?.trim().slice(0, 100),
    partsVisible: [...document.querySelectorAll(".plate [data-part]")].filter((e) => getComputedStyle(e).opacity === "1").length,
  }));
  record("no js", nojs);
  await context.close();
}

// Axe.
for (const [path, label, viewport] of [
  ["/", "home", { width: 1440, height: 960 }],
  ["/contact", "contact", { width: 390, height: 844 }],
  ["/services", "services", { width: 390, height: 844 }],
]) {
  const { context, page } = await newPage({ viewport });
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  const results = await new AxeBuilder({ page }).analyze();
  record(`axe ${label}`, results.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })));
  await context.close();
}

// Performance: local and fast 3G.
{
  const { context, page } = await newPage();
  await page.addInitScript(() => {
    window.__vitals = { lcp: 0, cls: 0 };
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (entry.entryType === "largest-contentful-paint") window.__vitals.lcp = entry.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__vitals.cls += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    } catch {}
  });
  await page.goto(base, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  const local = await page.evaluate(() => ({
    ...window.__vitals,
    resources: performance.getEntriesByType("resource").length,
    transfer: performance.getEntriesByType("resource").reduce((sum, e) => sum + (e.transferSize || 0), 0),
    nav: performance.getEntriesByType("navigation")[0]?.toJSON(),
  }));
  record("perf local", local);

  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: 1.6 * 1024 * 1024 / 8,
    uploadThroughput: 750 * 1024 / 8,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto(`${base}/?slow=1`, { waitUntil: "load" });
  await page.waitForTimeout(1800);
  const slow = await page.evaluate(() => ({
    ...window.__vitals,
    resources: performance.getEntriesByType("resource").length,
    transfer: performance.getEntriesByType("resource").reduce((sum, e) => sum + (e.transferSize || 0), 0),
    textVisible: document.querySelector("h1")?.innerText,
  }));
  record("perf slow3g cpu4x", slow);
  await context.close();
}

console.log("\nDONE");
await browser.close();

import { chromium } from "playwright";

const browser = await chromium.launch();

async function measure(label, { width = 1440, height = 960, slow = false, cacheDisabled = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__vitals = { lcp: 0, cls: 0, lcpElement: null };
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === "largest-contentful-paint") {
            window.__vitals.lcp = entry.startTime;
            window.__vitals.lcpElement = entry.element?.tagName + "." + (entry.element?.className || "");
          }
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__vitals.cls += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    } catch {}
  });

  const cdp = await context.newCDPSession(page);
  if (slow) {
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  if (cacheDisabled) await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });

  const start = Date.now();
  await page.goto(`http://localhost:4321/?perf=${label}`, { waitUntil: "load" });
  await page.waitForTimeout(2200);
  const data = await page.evaluate(() => {
    const resources = performance.getEntriesByType("resource");
    const nav = performance.getEntriesByType("navigation")[0];
    return {
      ...window.__vitals,
      resources: resources.length,
      transfer: resources.reduce((sum, e) => sum + (e.transferSize || 0), 0),
      domContentLoaded: nav?.domContentLoadedEventEnd,
      loadEvent: nav?.loadEventEnd,
      h1: document.querySelector("h1")?.innerText,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  data.wall = Date.now() - start;
  console.log(label, JSON.stringify(data, null, 0));
  await context.close();
}

await measure("local-desktop");
await measure("fast3g-mobile", { width: 390, height: 844, slow: true, cacheDisabled: true });
await measure("fast3g-desktop", { width: 1440, height: 960, slow: true, cacheDisabled: true });

// Text zoom / narrow width overflow checks.
{
  const context = await browser.newContext({ viewport: { width: 320, height: 780 } });
  const page = await context.newPage();
  for (const path of ["/", "/services", "/studio", "/contact", "/privacy"]) {
    await page.goto(`http://localhost:4321${path}`, { waitUntil: "networkidle" });
    const narrow = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: innerWidth,
      scrollH: document.documentElement.scrollHeight,
    }));
    console.log("320", path, JSON.stringify(narrow));
  }
  await page.goto("http://localhost:4321/", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await page.waitForTimeout(300);
  console.log(
    "text-200",
    await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: innerWidth,
      h1: document.querySelector("h1")?.getBoundingClientRect().toJSON(),
    })),
  );
  await context.close();
}

// Interaction timing: tab switch and wheel hover.
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const page = await context.newPage();
  await page.goto("http://localhost:4321/", { waitUntil: "networkidle" });
  const timing = await page.evaluate(async () => {
    const tab = document.querySelector('[data-record-tab][data-day="2"]');
    tab.click();
    const start = performance.now();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return { tabClickToPaint: performance.now() - start, selected: document.querySelector('[data-record-tab][aria-selected="true"]')?.textContent?.trim() };
  });
  console.log("interaction", JSON.stringify(timing));
  await context.close();
}

await browser.close();

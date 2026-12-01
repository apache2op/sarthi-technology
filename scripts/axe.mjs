import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const browser = await chromium.launch();
for (const path of ["/", "/contact", "/services", "/studio", "/privacy", "/does-not-exist"]) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const page = await context.newPage();
  await page.goto(`http://localhost:4321${path}`, { waitUntil: "networkidle" });
  const results = await new AxeBuilder({ page }).analyze();
  console.log(`\n=== ${path} ===`);
  for (const v of results.violations) {
    console.log(`\n${v.id} (${v.impact})`);
    for (const n of v.nodes) {
      console.log("TARGET", JSON.stringify(n.target));
      console.log("HTML", n.html.slice(0, 300));
      console.log("WHY", n.failureSummary?.slice(0, 300));
    }
  }
  await context.close();
}
await browser.close();

/*
 * Snapshot the staggered hex cascade by capturing frames mid-spring.
 * Disable reducedMotion so the entrance animation actually runs.
 */
import { chromium } from "@playwright/test";

async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    reducedMotion: "no-preference",
  });
  const page = await ctx.newPage();
  await page.goto(process.env.URL ?? "http://localhost:4444/", {
    waitUntil: "networkidle",
  });

  // Pre-scroll so the grid is just out of view, then scroll into it
  // and capture three frames during the cascade.
  await page.evaluate(() => {
    const heading = document.querySelector("#lessons-grid-heading");
    if (!heading) return;
    const top = heading.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - window.innerHeight - 200, behavior: "instant" });
  });
  await page.waitForTimeout(100);
  await page.evaluate(() => {
    const heading = document.querySelector("#lessons-grid-heading");
    if (!heading) return;
    const top = heading.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - 80, behavior: "instant" });
  });

  // Three frames spaced across the cascade to show the wave passing.
  for (const [delayMs, label] of [
    [90, "frame-a"],
    [220, "frame-b"],
    [420, "frame-c"],
  ] as const) {
    await page.waitForTimeout(delayMs);
    await page.screenshot({
      path: `designs/snapshots/cascade-${label}.png`,
      clip: { x: 0, y: 0, width: 1280, height: 900 },
    });
  }

  await browser.close();
  console.log("wrote cascade snapshots");
}

main();

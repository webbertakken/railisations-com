import { chromium } from "@playwright/test";

async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  await page.goto(process.env.URL ?? "http://localhost:4444/", {
    waitUntil: "networkidle",
  });

  // Hero/intro -> Segment 1: spine emerges from behind the title.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "designs/snapshots/fade-intro-to-segment1.png",
    clip: { x: 0, y: 0, width: 1280, height: 900 },
  });

  // Segment 1 -> Cluster 1: spine fades into the gear hub.
  const hub = page.getByRole("heading", { level: 2, name: /lessons learned/i });
  await hub.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -560));
  await page.screenshot({
    path: "designs/snapshots/fade-segment1-to-cluster1.png",
    clip: { x: 0, y: 0, width: 1280, height: 900 },
  });

  // Cluster 1 -> Segment 2: spine fades back in from above.
  const seg2First = page
    .getByRole("heading", { level: 3, name: "Model context protocol" })
    .first();
  await seg2First.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -380));
  await page.screenshot({
    path: "designs/snapshots/fade-cluster1-to-segment2.png",
    clip: { x: 0, y: 0, width: 1280, height: 900 },
  });

  // Segment 2 -> Cluster 2: end of mid segment fades into next cluster.
  const seg2Last = page
    .getByRole("heading", { level: 3, name: "Agent-first operating systems" })
    .first();
  await seg2Last.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 80));
  await page.screenshot({
    path: "designs/snapshots/fade-segment2-to-cluster2.png",
    clip: { x: 0, y: 0, width: 1280, height: 900 },
  });

  // Final segment -> editorial epilogue: spine dissolves before
  // "The story continues" / "Have a lesson worth adding?".
  const epilogue = page.getByRole("heading", {
    level: 3,
    name: /have a lesson worth adding/i,
  });
  await epilogue.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -120));
  await page.screenshot({
    path: "designs/snapshots/fade-segment3-to-epilogue.png",
    clip: { x: 0, y: 0, width: 1280, height: 900 },
  });

  await browser.close();
  console.log("wrote fade snapshots");
}

main();

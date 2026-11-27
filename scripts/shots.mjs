// Visual QA / fidelity harness. Screenshots a running page (desktop + mobile),
// optionally per-selector, and reports horizontal-overflow at several widths.
//
// Usage:
//   npm run dev                     # start the site first (or `npm run preview`)
//   node scripts/shots.mjs                         # /styleguide, default shots
//   node scripts/shots.mjs http://localhost:4321/  # any URL
//   node scripts/shots.mjs <url> ".nav_component,.footer_wrap"  # extra selectors
//
// Output goes to ./.shots/ (git-ignored). Needs `playwright-core` (devDep) and a
// Chromium/Chrome — it auto-detects system Chrome or the Playwright cache, or set
// CHROME_PATH=/path/to/chrome.
//
// Why this exists: when migrating a Webflow site, the rebuilt Astro page MUST look
// identical. Capture the same views here and compare against the Webflow original
// (open its exported HTML side by side), and confirm ZERO horizontal overflow.

import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const URL = process.argv[2] || "http://localhost:4321/styleguide";
const EXTRA = (process.argv[3] || "").split(",").map((s) => s.trim()).filter(Boolean);
const OUT = ".shots";

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
  ].filter(Boolean);
  // Playwright's cached Chromium (any version)
  const cache = path.join(os.homedir(), "Library/Caches/ms-playwright");
  try {
    for (const dir of fs.readdirSync(cache).filter((d) => d.startsWith("chromium-"))) {
      const p = path.join(cache, dir, "chrome-mac-arm64", "Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
      if (fs.existsSync(p)) candidates.push(p);
      const p2 = path.join(cache, dir, "chrome-mac-x64", "Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
      if (fs.existsSync(p2)) candidates.push(p2);
    }
  } catch {}
  return candidates.find((p) => p && fs.existsSync(p));
}

const exe = findChrome();
if (!exe) {
  console.error("No Chrome/Chromium found. Set CHROME_PATH=… or run: npx playwright install chromium");
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });

const DEFAULT_SELECTORS = [".nav_component", ".footer_wrap", ".accordion_wrap", ".tab_wrap", ".slider_wrap", ".form_element"];
const selectors = EXTRA.length ? EXTRA : DEFAULT_SELECTORS;

const browser = await chromium.launch({ executablePath: exe });

// 1) Full-page desktop + mobile
for (const [name, vw] of [["desktop", 1440], ["mobile", 390]]) {
  const p = await browser.newPage({ viewport: { width: vw, height: 900 } });
  await p.goto(URL, { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${OUT}/full-${name}.png`, fullPage: true });
  console.log(`✓ ${OUT}/full-${name}.png`);
  if (name === "desktop") {
    for (const sel of selectors) {
      const el = p.locator(sel).first();
      if ((await el.count()) === 0) continue;
      const safe = sel.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
      try {
        await el.scrollIntoViewIfNeeded();
        await el.screenshot({ path: `${OUT}/${safe}.png` });
        console.log(`✓ ${OUT}/${safe}.png`);
      } catch {}
    }
  }
  await p.close();
}

// 2) Horizontal-overflow report (a rebuilt page must not scroll sideways)
console.log("\nHorizontal overflow (should be x=0 at every width):");
for (const vw of [1440, 1024, 768, 390]) {
  const p = await browser.newPage({ viewport: { width: vw, height: 900 } });
  await p.goto(URL, { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  const x = await p.evaluate(() => {
    window.scrollTo(9999, 0);
    const v = window.scrollX;
    window.scrollTo(0, 0);
    return v;
  });
  console.log(`  ${vw}px → scroll-x=${x} ${x === 0 ? "✓" : "✗ OVERFLOW"}`);
  await p.close();
}

await browser.close();

// Real-browser evidence: screenshots across viewports and states, plus axe "incomplete" review items.
// Usage: node scripts/qa/screenshots.mjs <outDir> [baseUrl]   (serve the production build first: npm run build && npx astro preview --port 4324)
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const out = process.argv[2] ?? 'qa-screenshots';
const base = process.argv[3] ?? 'http://localhost:4324/Portfolio/';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const ctx = (opts) => browser.newContext({ reducedMotion: 'reduce', ...opts });

for (const w of [320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920, 2560]) {
  const c = await ctx({ viewport: { width: w, height: w < 700 ? 800 : 900 } });
  const p = await c.newPage(); await p.goto(base); await p.waitForLoadState('networkidle');
  await p.screenshot({ path: `${out}/hero-${w}.png` });
  const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(`hero ${w}px overflow=${o}`);
  if ([1440, 390, 768].includes(w)) await p.screenshot({ path: `${out}/full-${w}.png`, fullPage: true });
  await c.close();
}
// Orientation and short viewports
for (const [name, vw] of [['landscape-844x390', { width: 844, height: 390 }], ['short-1280x500', { width: 1280, height: 500 }]]) {
  const c = await ctx({ viewport: vw }); const p = await c.newPage(); await p.goto(base); await p.waitForLoadState('networkidle'); await p.screenshot({ path: `${out}/${name}.png` }); await c.close();
}
// States at desktop
{
  const c = await ctx({ viewport: { width: 1440, height: 900 } }); const p = await c.newPage(); await p.goto(base);
  await p.locator('#work').scrollIntoViewIfNeeded();
  await p.locator('button.row').first().scrollIntoViewIfNeeded();
  await p.screenshot({ path: `${out}/work-1440.png` });
  await p.locator('button.row[data-case-open="55-tech-crm"]').click(); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/case-dialog-1440.png` });
  const ax = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  await p.keyboard.press('Escape');
  await p.locator('[data-lab]').scrollIntoViewIfNeeded(); await p.locator('[data-h="1"]').focus(); await p.keyboard.press('ArrowRight');
  await p.screenshot({ path: `${out}/curve-lab-focus-1440.png` });
  await p.locator('#contact').scrollIntoViewIfNeeded(); await p.locator('[data-copy-btn]').focus(); await p.screenshot({ path: `${out}/contact-focus-1440.png` });
  const home = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  console.log('axe violations', ax.violations.length + home.violations.length, 'incomplete:', [...ax.incomplete, ...home.incomplete].map((i) => `${i.id}(${i.nodes.length})`).join(', '));
  await c.close();
}
// Mobile states
{
  const c = await ctx({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); const p = await c.newPage(); await p.goto(base);
  await p.locator('[data-menu-open]').click(); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/mobile-menu-390.png` });
  await p.keyboard.press('Escape');
  await p.locator('button.row[data-case-open="client-briefing-platform"]').scrollIntoViewIfNeeded(); await p.locator('button.row[data-case-open="client-briefing-platform"]').click(); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/case-dialog-390.png` });
  await p.keyboard.press('Escape');
  await p.locator('[data-lab]').scrollIntoViewIfNeeded(); await p.locator('.lab__stage').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${out}/curve-lab-390.png` });
  await c.close();
}
await browser.close();

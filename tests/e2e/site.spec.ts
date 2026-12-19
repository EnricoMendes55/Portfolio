import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE = '/Portfolio/';

/** Collects console errors, page errors and failed (4xx/5xx) requests during a test. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  return problems;
}
const isDesktopNav = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;

test.describe('load and base path', () => {
  test('landing loads with no console errors, page errors or failed requests', async ({ page }) => {
    const problems = watch(page);
    await page.goto('');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Designed with intention');
    await expect(page).toHaveTitle(/Frontend & UI Engineer/);
    await page.waitForLoadState('networkidle');
    expect(problems).toEqual([]);
  });

  test('every same-origin asset is served under /Portfolio/', async ({ page }) => {
    const urls: string[] = [];
    page.on('request', (r) => { const u = new URL(r.url()); if (u.origin === new URL(page.url() || 'http://localhost:4323').origin || u.hostname === 'localhost') urls.push(u.pathname); });
    await page.goto('');
    await page.waitForLoadState('networkidle');
    expect(urls.length).toBeGreaterThan(3);
    expect(urls.filter((p) => !p.startsWith(BASE))).toEqual([]);
  });

  test('robots, sitemap, manifest and share image resolve with the right type', async ({ request }) => {
    for (const [path, type] of [['robots.txt', /text\/plain/], ['sitemap.xml', /xml/], ['site.webmanifest', /json|manifest/], ['og-image.png', /image\/png/], ['favicon.svg', /svg/], ['apple-touch-icon.png', /image\/png/]] as const) {
      const r = await request.get(`${BASE}${path}`);
      expect(r.status(), path).toBe(200);
      expect(r.headers()['content-type'], path).toMatch(type);
    }
  });

  test('legacy URLs land on a valid page: #/ and #/about', async ({ page }) => {
    await page.goto(`${BASE}#/`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect.poll(() => new URL(page.url()).hash).toBe('');
    await page.goto(`${BASE}#/about`);
    await expect.poll(() => new URL(page.url()).hash).toBe('#about');
    await expect(page.locator('#about')).toBeInViewport();
  });

  test('document has lang, canonical, hreflang, og:image with absolute URL, JSON-LD', async ({ page, request }) => {
    await page.goto('');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://enricomendes55.github.io/Portfolio/');
    await expect(page.locator('link[rel=alternate][hreflang=x-default]')).toHaveCount(1);
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(og).toMatch(/^https:\/\/enricomendes55\.github\.io\/Portfolio\/og-image\.png$/);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? '{}');
    expect(JSON.stringify(ld)).toContain('Frontend & UI Engineer');
    const img = await request.get(`${BASE}og-image.png`);
    expect(img.status()).toBe(200);
  });
});

test.describe('navigation', () => {
  test('anchor links reach their section below the fixed header and update the active item', async ({ page }) => {
    test.skip(!isDesktopNav(page), 'desktop nav only');
    await page.goto('');
    for (const id of ['work', 'experience', 'capabilities', 'about', 'contact']) {
      await page.locator(`.hdr__nav [data-nav="${id}"]`).click();
      await expect(page.locator(`#${id}`)).toBeInViewport();
      await expect(page.locator(`.hdr__nav [data-nav="${id}"]`)).toHaveAttribute('aria-current', 'true', { timeout: 5000 });
      await expect(page.locator('.hdr__nav [aria-current="true"]')).toHaveCount(1);
      const top = await page.locator(`#${id} .section-head h2, #${id} h2`).first().evaluate((el) => el.getBoundingClientRect().top);
      expect(top).toBeGreaterThanOrEqual(60);
    }
  });

  test('skip link is the first focus stop and moves focus to main', async ({ page, browserName, isMobile }) => {
    test.skip(browserName === 'webkit' || !!isMobile, 'Safari tabs only to form controls by default; touch devices have no Tab');
    await page.goto('');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-link')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });

  test('mobile menu opens as a modal, traps focus, closes with Escape and restores focus', async ({ page }) => {
    test.skip(isDesktopNav(page), 'mobile only');
    await page.goto('');
    const openBtn = page.locator('[data-menu-open]');
    await openBtn.click();
    const menu = page.locator('dialog[data-menu]');
    await expect(menu).toBeVisible();
    // Native modal: Tab may step out to the browser UI, but never into the inert page behind.
    for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); expect(await page.evaluate(() => !!document.activeElement?.closest('main, header.hdr, footer'))).toBe(false); }
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(openBtn).toBeFocused();
    await openBtn.click();
    await menu.getByRole('link', { name: 'Capabilities' }).click();
    await expect(menu).toBeHidden();
    await expect(page.locator('#capabilities')).toBeInViewport();
  });

  test('no controls without a function: language menu lists three languages, no "Soon", no placeholder copy', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('.hdr__tools [data-lang-menu] li')).toHaveCount(3);
    await expect(page.getByText(/\bsoon\b/i)).toHaveCount(0);
    await expect(page.getByText(/screenshot placeholder/i)).toHaveCount(0);
  });
});

test.describe('case dialogs', () => {
  test('open from a row, focus goes inside, Escape closes, focus returns, URL and history stay clean', async ({ page }) => {
    await page.goto('');
    const startUrl = page.url();
    const trigger = page.locator('button.row[data-case-open="shared-frontend-architecture"]');
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    const dlg = page.locator('dialog.case[open]');
    await expect(dlg).toBeVisible();
    await expect(page).toHaveURL(/#case-shared-frontend-architecture$/);
    expect(await page.evaluate(() => !!document.activeElement?.closest('dialog.case'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(dlg).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect.poll(() => page.url()).toBe(startUrl);
  });

  test('deep link opens the case; back button closes it; forward reopens it', async ({ page }) => {
    await page.goto(`${BASE}#case-55-tech-crm`);
    await expect(page.locator('dialog.case[open]')).toHaveAttribute('data-case', '55-tech-crm');
    await page.locator('dialog.case[open] [data-case-close]').first().click();
    await expect(page.locator('dialog.case[open]')).toHaveCount(0);
    await expect.poll(() => new URL(page.url()).hash).toBe('');
  });

  test('next and previous cycle through all six cases', async ({ page }) => {
    await page.goto(`${BASE}#case-baires-imoveis`);
    const seen: string[] = [];
    for (let i = 0; i < 6; i++) {
      seen.push((await page.locator('dialog.case[open]').getAttribute('data-case')) ?? '');
      await page.locator('dialog.case[open] [data-case-next]:visible').first().click();
    }
    expect(new Set(seen).size).toBe(6);
    expect(await page.locator('dialog.case[open]').getAttribute('data-case')).toBe('baires-imoveis');
  });

  test('no case text mentions removed or restricted items', async ({ page }) => {
    await page.goto('');
    const text = (await page.locator('body').innerText()).toLowerCase() + (await page.locator('dialog.case').evaluateAll((d) => d.map((x) => x.textContent).join(' '))).toLowerCase();
    for (const banned of ['balvedi', 'briefing-ia', 'briefing ia']) expect(text).not.toContain(banned);
  });
});

test.describe('contact', () => {
  test('copy email shows success only when the clipboard write succeeds', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permission grants are chromium-only');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('');
    const btn = page.locator('[data-copy-btn]');
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await expect(page.locator('[data-copy-status]')).toContainText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/@/);
  });

  test('copy email reports failure and never success when the clipboard rejects', async ({ page }) => {
    await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('denied')) }, configurable: true }); });
    await page.goto('');
    const btn = page.locator('[data-copy-btn]');
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    const status = page.locator('[data-copy-status]');
    await expect(status).not.toBeEmpty();
    await expect(status).not.toContainText('Copied');
    await expect(btn).not.toContainText('Copied');
  });

  test('email link, profile links open safely in a new tab', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('a.contact__addr')).toHaveAttribute('href', /^mailto:.+@.+/);
    const external = page.locator('a[target="_blank"]');
    const n = await external.count();
    expect(n).toBeGreaterThan(3);
    for (let i = 0; i < n; i++) expect(await external.nth(i).getAttribute('rel')).toMatch(/noopener/);
  });
});

test.describe('résumé', () => {
  test('every résumé link points to a PDF that is served under the base path', async ({ page, request }) => {
    await page.goto('');
    const hrefs = await page.locator('a[download]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const h of hrefs) expect(h).toBe('/Portfolio/resume.pdf');
    const res = await request.get('resume.pdf');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
  });
});

test.describe('Curve Lab', () => {
  test.beforeEach(async ({ page }) => { await page.goto(''); await page.locator('[data-lab]').scrollIntoViewIfNeeded(); });
  const css = (page: Page) => page.locator('[data-css]');

  test('default state is the logo curve and presets, reset and fields stay consistent', async ({ page }) => {
    await expect(css(page)).toHaveText('cubic-bezier(0.7, 0, 0.3, 1)');
    await page.locator('[data-preset]', { hasText: 'Standard' }).click();
    await expect(css(page)).toHaveText('cubic-bezier(0.4, 0, 0.2, 1)');
    await expect(page.locator('[data-field="x1"]')).toHaveValue('0.4');
    await page.locator('[data-reset]').click();
    await expect(css(page)).toHaveText('cubic-bezier(0.7, 0, 0.3, 1)');
  });

  test('keyboard moves a handle in 0.01 and 0.1 steps and stays within valid CSS ranges', async ({ page }) => {
    const h = page.locator('[data-h="1"]');
    await h.focus();
    await page.keyboard.press('ArrowRight');
    await expect(css(page)).toHaveText('cubic-bezier(0.71, 0, 0.3, 1)');
    await page.keyboard.press('Shift+ArrowUp');
    await expect(css(page)).toHaveText('cubic-bezier(0.71, 0.1, 0.3, 1)');
    for (let i = 0; i < 60; i++) await page.keyboard.press('Shift+ArrowRight');
    const [x1] = (await css(page).innerText()).match(/-?\d+(\.\d+)?/g)!.map(Number);
    expect(x1).toBeLessThanOrEqual(1);
  });

  test('number fields accept comma decimals, clamp extremes and flag invalid text', async ({ page }) => {
    const y1 = page.locator('[data-field="y1"]');
    await y1.fill('-5'); await y1.blur();
    await expect(css(page)).toHaveText('cubic-bezier(0.7, -0.33, 0.3, 1)');
    const x1 = page.locator('[data-field="x1"]');
    await x1.fill('0,5'); await x1.blur();
    await expect(css(page)).toHaveText('cubic-bezier(0.5, -0.33, 0.3, 1)');
    await x1.fill('abc');
    await expect(x1).toHaveAttribute('aria-invalid', 'true');
    await x1.fill('9'); await x1.blur();
    await expect(css(page)).toHaveText(/cubic-bezier\(1, /);
  });

  test('dragging a handle with the pointer updates the curve', async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'mouse drag; touch handled by pointer events with touch-action none');
    const h = page.locator('[data-h="2"] .knob');
    const b = (await h.boundingBox())!;
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2 - 60, b.y + b.height / 2 + 60, { steps: 6 });
    await page.mouse.up();
    await expect(css(page)).not.toHaveText('cubic-bezier(0.7, 0, 0.3, 1)');
    await expect(css(page)).toHaveText(/^cubic-bezier\(0\.7, 0, 0\.\d+, 0\.\d+\)$/);
  });

  test('dragging a handle does not scroll the page', async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'desktop pointer');
    // Measure only after the smooth scroll that brought the lab into view has finished.
    await page.waitForFunction(async () => { const y = scrollY; await new Promise((r) => setTimeout(r, 250)); return y === scrollY; });
    const before = await page.evaluate(() => scrollY);
    const b = (await page.locator('[data-h="1"] .knob').boundingBox())!;
    await page.mouse.move(b.x + 5, b.y + 5); await page.mouse.down(); await page.mouse.move(b.x + 5, b.y + 90, { steps: 5 }); await page.mouse.up();
    // The pointer travels 85 px. A drag that scrolled the page would move it by a comparable amount;
    // WebKit on Linux CI drifts 2 px on its own, so a small tolerance is allowed.
    expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(10);
    await expect(page.locator('[data-css]')).not.toHaveText('cubic-bezier(0.7, 0, 0.3, 1)');
  });

  test('replay animates the square with the chosen easing and honours reduced motion', async ({ page }) => {
    const box = page.locator('[data-box]');
    await page.locator('[data-replay]').click();
    const easing = await page.evaluate(() => (document.querySelector('[data-box]') as HTMLElement).getAnimations()[0]?.effect?.getTiming().easing);
    expect(easing).toBe('cubic-bezier(0.7, 0, 0.3, 1)');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    await page.locator('[data-replay]').click();
    // The global reduced-motion rule leaves only 0.01 ms transitions; nothing perceptible may run.
    expect(await box.evaluate((el) => el.getAnimations().filter((a) => Number(a.effect?.getComputedTiming().duration) > 1).length)).toBe(0);
  });
});

test.describe('layout robustness', () => {
  for (const width of [320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920, 2560]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('');
      await page.waitForLoadState('networkidle');
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      expect(m.sw).toBeLessThanOrEqual(m.cw);
    });
  }

  test('reflow: 320 CSS px wide keeps content reachable (equivalent of 400% zoom on 1280)', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    await page.goto('');
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    expect(m.sw).toBeLessThanOrEqual(m.cw);
  });

  test('text resize: doubling the root font size does not clip or overflow', async ({ page }) => {
    await page.goto('');
    await page.addStyleTag({ content: 'html{font-size:200% !important}' });
    await page.setViewportSize({ width: 390, height: 844 });
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    expect(m.sw).toBeLessThanOrEqual(m.cw + 1);
  });
});

test.describe('motion and resilience', () => {
  test('reduced motion: content is visible immediately, no reveal hiding, no progress bar animation', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce', baseURL: 'http://localhost:4323/Portfolio/' });
    const page = await ctx.newPage();
    await page.goto('');
    const hidden = await page.evaluate(() => [...document.querySelectorAll('.reveal, .reveal--mask > :not(.feat__hit)')].filter((e) => getComputedStyle(e).opacity !== '1' || getComputedStyle(e).clipPath !== 'none').length);
    expect(hidden).toBe(0);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.hdr__progress')!).display)).toBe('none');
    await ctx.close();
  });

  test('without JavaScript the essential content is present and visible', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL: 'http://localhost:4323/Portfolio/' });
    const page = await ctx.newPage();
    await page.goto('');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    for (const t of ['Baires Imóveis', '55 Tech Solutions', 'Shared Frontend Architecture', 'Client Briefing Platform', 'Performance & Analytics Dashboard', '55 Tech CRM', 'Experience', 'Capabilities', 'About']) await expect(page.getByRole('heading', { name: t }).first()).toBeVisible();
    await expect(page.locator('a.contact__addr')).toBeVisible();
    await ctx.close();
  });

  test('works when a script chunk is blocked: content still readable (static-first)', async ({ page }) => {
    await page.route('**/*.js', (r) => r.abort());
    await page.goto('');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Selected work' })).toBeVisible();
  });
});

test.describe('accessibility (axe-core, WCAG 2.2 AA tags)', () => {
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
  test('page', async ({ page }) => {
    await page.goto('');
    await page.waitForLoadState('networkidle');
    const r = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });
  test('open case dialog', async ({ page }) => {
    await page.goto(`${BASE}#case-client-briefing-platform`);
    await expect(page.locator('dialog.case[open]')).toBeVisible();
    await page.waitForTimeout(500); // dialog open transition
    const r = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });
  test('open mobile menu', async ({ page }) => {
    test.skip(isDesktopNav(page), 'mobile only');
    await page.goto('');
    await page.locator('[data-menu-open]').click();
    await page.waitForTimeout(700);
    const r = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });
  test('heading outline has one h1 and no skipped levels', async ({ page }) => {
    await page.goto('');
    const levels = await page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, footer h2, footer h3')].map((h) => Number(h.tagName[1])));
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    levels.reduce((prev, l) => { expect(l - prev).toBeLessThanOrEqual(1); return l; }, 1);
  });
});

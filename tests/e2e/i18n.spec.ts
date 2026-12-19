import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE = '/Portfolio/';
const SITE = 'https://enricomendes55.github.io/Portfolio/';
const LOCALES = [
  { path: '', tag: 'en', h1: 'Designed with intention', overview: 'Overview' },
  { path: 'pt-br/', tag: 'pt-BR', h1: 'Desenhado com intenção', overview: 'Visão geral' },
  { path: 'es/', tag: 'es', h1: 'Diseñado con intención', overview: 'Resumen' },
];
const SLUGS = ['baires-imoveis', '55-tech-solutions', 'shared-frontend-architecture', 'client-briefing-platform', 'performance-analytics-dashboard', '55-tech-crm'];

for (const l of LOCALES) {
  test.describe(`locale ${l.tag}`, () => {
    test('lang, canonical, hreflang, share metadata and no errors', async ({ page }) => {
      const problems: string[] = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
      page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
      await page.goto(l.path);
      await expect(page.locator('html')).toHaveAttribute('lang', l.tag);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(l.h1);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', SITE + l.path);
      for (const other of LOCALES) await expect(page.locator(`link[rel=alternate][hreflang="${other.tag}"]`)).toHaveAttribute('href', SITE + other.path);
      await expect(page.locator('link[rel=alternate][hreflang=x-default]')).toHaveAttribute('href', SITE);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', SITE + l.path);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE}og-image.png`);
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', `${SITE}og-image.png`);
      await page.waitForLoadState('networkidle');
      expect(problems).toEqual([]);
    });

    test('every case opens from its deep link', async ({ page }) => {
      for (const slug of SLUGS) {
        await page.goto(`${l.path}#case-${slug}`);
        await page.reload();
        await expect(page.locator(`dialog.case[data-case="${slug}"]`)).toBeVisible();
        await expect(page.locator('dialog.case[open] .case__index')).toContainText(l.overview, { useInnerText: false });
      }
    });

    test('diagram labels stay inside the drawing', async ({ page }) => {
      await page.goto(l.path);
      for (const slug of SLUGS.slice(2)) {
        await page.goto(`${l.path}#case-${slug}`);
        await page.reload();
        const outside = await page.locator(`dialog.case[data-case="${slug}"] svg[role="img"] text`).evaluateAll((els) =>
          els.map((e) => ({ t: e.textContent, b: (e as SVGTextElement).getBBox(), moved: !!e.closest('[transform]') }))
            .filter((x) => !x.moved && (x.b.x < 0 || x.b.x + x.b.width > 640)).map((x) => x.t));
        expect(outside, slug).toEqual([]);
      }
    });

    for (const width of [320, 390, 768, 1024, 1280, 1440]) {
      test(`no horizontal overflow or header collision at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(l.path);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
        if (width >= 1024) {
          const gap = await page.evaluate(() => {
            const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
            return Math.min(box('.hdr__nav').left - box('.hdr__logo').right, box('.hdr__tools').left - box('.hdr__nav').right);
          });
          expect(gap).toBeGreaterThanOrEqual(8);
        }
      });
    }

    test('axe: page and an open case', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(l.path);
      const scan = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect((await scan()).violations.map((v) => v.id)).toEqual([]);
      await page.goto(`${l.path}#case-client-briefing-platform`);
      await page.reload();
      expect((await scan()).violations.map((v) => v.id)).toEqual([]);
    });
  });
}

test.describe('language choice', () => {
  test.use({ locale: 'pt-BR' });
  test('the browser language never redirects', async ({ page }) => {
    await page.goto('');
    await page.waitForLoadState('networkidle');
    expect(new URL(page.url()).pathname).toBe(BASE);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('the selector moves between the three languages', async ({ page }) => {
    await page.goto('');
    for (const l of [LOCALES[1], LOCALES[2], LOCALES[0]]) {
      const desktop = (page.viewportSize()?.width ?? 0) >= 1024;
      if (!desktop) await page.locator('[data-menu-open]').click();
      const menu = page.locator(desktop ? '.hdr__tools [data-lang-menu]' : '.menu__foot [data-lang-menu]');
      await menu.locator('button').click();
      await menu.locator(`a[hreflang="${l.tag}"]`).click();
      await expect(page.locator('html')).toHaveAttribute('lang', l.tag);
      expect(new URL(page.url()).pathname).toBe(BASE + l.path);
    }
  });

  test('sitemap lists the three URLs with alternates', async ({ request }) => {
    const xml = await (await request.get(`${BASE}sitemap.xml`)).text();
    for (const l of LOCALES) {
      expect(xml).toContain(`<loc>${SITE}${l.path}</loc>`);
      expect(xml).toContain(`hreflang="${l.tag}"`);
    }
  });
});

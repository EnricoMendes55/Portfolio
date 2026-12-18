# Testing

| Command | What it runs |
|---|---|
| `npm run build` | `astro check` (strict TypeScript, unused locals/params) then the static build |
| `npm run test:unit` | `node --test` on `tests/unit/*.test.ts` (Curve Lab easing maths). No dependency |
| `npm run test:e2e` | Playwright against the **production build** served under `/Portfolio/` (port 4323). Starts the server itself |
| `npm run test:e2e:chromium` | Same, Chromium only (fastest) |
| `node scripts/qa/contrast.mjs` | WCAG contrast of the palette and token pairs |
| `node scripts/qa/screenshots.mjs <dir> [url]` | Real-browser screenshots at 12 widths and key states, plus axe "needs review" items |

First time: `npx playwright install chromium firefox webkit`.

Projects: Chromium, Firefox, WebKit (desktop engines), Pixel 7 (Chromium) and iPhone 14 (WebKit) **emulation**. Emulation is not a physical device.

Coverage: load without console/page errors or 4xx, base path of every asset, robots/sitemap/manifest/OG image, legacy `#/` URLs, metadata and JSON-LD, anchors and active section, skip link, mobile menu (modal, focus, Esc), language menu, case dialogs (focus, Esc, deep link, history, cycling), copy-email success and failure, Curve Lab (presets, reset, keyboard, comma decimals, clamping, drag, no page scroll, easing used by the animation), overflow at 12 widths, 320 px reflow, 200 % text, reduced motion, JavaScript disabled, scripts blocked, axe WCAG 2.2 AA (page, dialog, menu), heading outline.

Known skips (by design): the skip-link Tab test is skipped on WebKit/touch (Safari tabs to controls only); clipboard permission grants are Chromium-only (a rejected clipboard is tested on every engine).
Environment note: in the authoring environment Firefox could not be launched (Windows refused to start the unsigned Playwright Firefox build: `spawn UNKNOWN`). The Firefox project runs in CI on Linux.

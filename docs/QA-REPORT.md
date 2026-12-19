# Phase 6 QA report

Scope: quality, accessibility, performance, SEO and publication readiness of the `redesign` branch. All results are from the production build (`npm run build`, `astro preview`) served under `/Portfolio/`. Nothing was published.

## Verdict
**CONDITIONAL GO.** QA complete and code technically ready. Content is not ready: the photo, the updated English résumé, screenshot permissions and several `TODO(confirm)` facts are pending (see `docs/CONTENT-PENDING.md`; `npm run check:release` fails on purpose until they are resolved).

## Issue log
| ID | Pri | Finding | Evidence | Fix | Validation | Status |
|---|---|---|---|---|---|---|
| Q-01 | P1 | Case content unreachable without JavaScript (dialogs closed, rows are buttons) | e2e "without JavaScript" failed | `<noscript>` style shows the six cases as sections | e2e on 4 engines | Fixed |
| Q-02 | P1 | Pasting an old `#/about` link into an open tab did not rewrite or scroll (only on load) | e2e legacy URL failed | rewrite also on `hashchange` | e2e | Fixed |
| Q-03 | P1 | Curve Lab and text resize: at 200 % root font size the lab overflowed (fields grid, duration row) | e2e text-resize, 414 > 390 px | fluid fields grid, wrapping duration row | e2e at 390 px | Fixed |
| Q-04 | P1 | Hero curve collided with the header controls at 2560 px | screenshot `hero-2560` | curve box capped at 1920 px, right-aligned | screenshot | Fixed |
| Q-05 | P1 | Closing a case with Esc added a history entry; Back re-opened it | code review + e2e | close steps back over the entry we added (or replaces a deep-link entry) | e2e history test | Fixed |
| Q-06 | P1 | Language menu: Escape did nothing after a mouse click in Safari (buttons are not focused on click) | WebKit e2e | Escape also handled at document level while open | WebKit e2e | Fixed |
| Q-07 | P2 | `aria-label` on a `<p>` (stack tags), prohibited ARIA | axe incomplete | `<ul>` with `<li>` | axe | Fixed |
| Q-08 | P2 | Preset/field/chip borders at 1.9:1 | contrast script | functional borders use `--color-border-control` (3.5:1) | `scripts/qa/contrast.mjs` | Fixed |
| Q-09 | P2 | Text inputs: number inputs showed locale comma, mixed with `0.7` in the CSS output | manual | text inputs accepting `.` and `,`, `aria-invalid`, clamp | unit + e2e | Fixed |
| Q-10 | P2 | Newsreader weight axis shipped (only 400 used): 5 font files, 184 KB | network list | axis pinned to 400 (`scripts/fonts/pin-newsreader.py`) | Lighthouse: 217 to 144 KB | Fixed |
| Q-11 | P2 | JSON-LD had Person only | review | `@graph`: Person, WebSite, ProfilePage (public facts only) | parsed in e2e | Fixed |
| Q-12 | P2 | Placeholder label contrast 4.1:1 | axe (Phase 5) | secondary text colour | axe | Fixed |
| Q-13 | P3 | `npm audit`: 4 moderate (svgo, css-what, css-select via `astro`) | `npm audit` | Not changed: build-time only, processes our own SVGs; the proposed "fix" downgrades Astro 7 to 5.15.9 | n/a | Accepted |
| Q-14 | P3 | Axe "needs review": contrast over gradients and the portrait (70 nodes) | axe incomplete | Text sits on Obsidian-to-warm-brown gradients; measured pairs in the table below pass. **Re-check once the final photo is in** | manual | Open until photo |
| Q-15 | P3 | Firefox cannot be launched in the authoring environment | `spawn UNKNOWN` | Runs in CI (Linux) | n/a | Blocked locally |
| Q-16 | P3 | Curve Lab is never torn down (single static instance) | review | Documented; listeners live for the page lifetime, the dot loop ends with each replay | n/a | Accepted |

No P0 found. No credentials, tokens, `.env`, source maps, third-party requests or `innerHTML` in tree; history scanned for key patterns (none).

## Results
- **Automated**: unit 9/9; Playwright 155 passed, 17 skipped (documented), 0 failed on Chromium, WebKit, Pixel 7 emulation, iPhone 14 emulation. Firefox: BLOCKED locally.
- **axe-core (WCAG 2.2 A/AA tags)**: 0 violations on page, open case dialog and open mobile menu. Automated checks are not proof of conformance.
- **Lighthouse** (13.9.0, simulated throttling, localhost, median of 3):

| | Perf | A11y | BP | SEO | FCP/LCP | CLS | TBT | SI | Transfer |
|---|---|---|---|---|---|---|---|---|---|
| Desktop before | 100 | 100 | 100 | 100 | 269 ms | 0 | 0 | 452 | 217 KB |
| Desktop after | 100 | 100 | 100 | 100 | 259 ms | 0.001 | 0 | 457 | 144 KB |
| Mobile before | 100 | 100 | 100 | 100 | 906 ms | 0 | 85 ms | 1195 | 217 KB |
| Mobile after | 100 | 100 | 100 | 100 | 907 ms | 0 | 34 ms | 1178 | 144 KB |

TBT is not INP. INP was not measured (no field data, no instrumented interaction trace). Lab results are not field data.
- **Bundles**: JS 1 chunk of 4.4 KB (Curve Lab) plus ~2 KB inline; CSS 48 KB (11 KB gzip); HTML 95 KB; fonts 41+23+23+25 KB (latin, preloaded: Bricolage only); `dist` 421 KB.
- **Responsive**: no horizontal overflow at 320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920, 2560 (scripted, 4 engines), 320 px reflow, 200 % text. Landscape 844×390 and 1280×500 viewed. Not tested: physical devices, browser zoom UI, Safari iOS.
- **Palette contrast** (`scripts/qa/contrast.mjs`): Ivory 16.3, secondary 8.8, Ash 6.2, Champagne 8.8 on Obsidian; Ash 5.5 and Champagne 7.8 on Graphite; button text on Champagne 8.8. Functional borders 3.5:1. Decorative hairlines are below 3:1 by design.
- **Links**: 59 internal anchors resolve, no duplicate ids. External: 6 client sites, GitHub, Wellfound 200; LinkedIn returns 999 to automated requests (bot block, not a confirmed failure). All `target=_blank` have `noopener`.
- **SEO**: title, description, canonical, hreflang + x-default (only enabled locales), OG/Twitter, `og-image.png` 1200×630 PNG 61 KB (200, `image/png`), sitemap, robots, manifest, JSON-LD parsed. Share previews on platforms cannot be validated before publication.
- **Compatibility**: `/Portfolio/` and `/Portfolio/#/` verified; every asset under `/Portfolio/`.

## Test matrix (summary)
| Area | Scenario | Engine / viewport | Method | Result |
|---|---|---|---|---|
| Load | no console/page errors, no 4xx | Chromium, WebKit, Pixel 7, iPhone 14 | automated | PASS |
| Load | Firefox (all flows above) | Firefox, CI Linux | automated | PASS (CI on `dcf6363`: 195 passed, 20 skipped) |
| Base path | assets, robots, sitemap, manifest, OG | all but Firefox | automated | PASS |
| Legacy URLs | `#/`, `#/about`, hashchange | all but Firefox | automated | PASS |
| Nav | anchors, header offset, active item | desktop engines | automated | PASS |
| Nav | mobile menu modal, focus, Esc | Pixel 7, iPhone 14 emulation | automated | PASS |
| Nav | skip link | Chromium | automated | PASS; NOT APPLICABLE on WebKit/touch |
| Language | menu open/Esc/focus, locked locales | desktop engines | automated | PASS |
| Cases | open, focus, Esc, deep link, history, cycling | all but Firefox | automated | PASS |
| Contact | copy success; copy failure never shows success | Chromium (success), all (failure) | automated | PASS |
| Curve Lab | presets, reset, keyboard, comma, clamp, drag, no scroll, easing string | all but Firefox (drag desktop only) | automated | PASS |
| Curve Lab | touch drag on a physical device | n/a | manual | NOT TESTED |
| Layout | overflow at 12 widths, 320 reflow, 200 % text | all but Firefox | automated | PASS |
| Motion | reduced motion content visible; JS off; scripts blocked | Chromium, WebKit | automated | PASS |
| A11y | axe page, dialog, menu | all but Firefox | automated | PASS (0 violations) |
| A11y | screen reader (NVDA, VoiceOver) | n/a | manual | NOT TESTED |
| Browsers | Safari iOS, Chrome Android devices | n/a | physical | NOT TESTED (emulation only) |
| Perf | Lighthouse desktop/mobile, 3 runs each | Chrome | tool | PASS vs targets (lab) |
| Perf | INP | n/a | field/trace | NOT TESTED |

## Phase 7 readiness (pre-deploy)
**GO** (December 2026), approved by the owner. Photograph, résumé and facts are in; `npm run check:release` passes.

Done: previous release tagged; release gate and tests added to `deploy.yml`; controls without function removed; public home pages captured for the Baires case and four more sites; owner validated the build on a real mobile device.

Validation: `astro check` 0 errors, unit 9/9, Playwright 161 passed / 15 skipped (Chromium, WebKit, two emulations; Firefox runs in CI). One earlier full run had 5 failures on emulated mobile WebKit that did not recur in two reruns. `npm audit` 4 moderate (unchanged, build-time). No linter is configured.

Not run before publication: production smoke tests, live Lighthouse, live accessibility and SEO checks, share previews.

## Production validation (December 2026)
Published by merging PR #1 (`79bf15c`); deploy run 50518201273 passed the release gate, type check, unit and e2e tests.

- Live smoke tests: Chromium at 1920, 1440, 1280, 768, 430, 390, 360 and 320; WebKit at 1440 and 390. No console errors, failed requests, broken images or horizontal overflow. All requests stay on the site's own host.
- Legacy `/#/` URL opens the new landing; the six case deep links open their dialogs.
- axe: 0 violations at 1440 and 390.
- Links answer 200, except LinkedIn (999, blocks automated clients).
- Lighthouse, 3 runs, median: mobile 100 / 100 / 100 / 100, LCP 1.43 s, CLS 0; desktop 100 / 100 / 100 / 100, LCP 0.36 s, CLS 0.003. Lab values; INP not measured.
- Not tested: screen reader, share-preview debuggers of each network. The owner validated a pre-release build on a real phone.

## Final release: languages, share image, résumé (19 December 2026)
Approved by the owner and published (merge `04620c1`, identical in content to the approved candidate `5d7092a`; deploy run 50524667934 succeeded). Phase 7 is complete.

- Added Brazilian Portuguese and Spanish. New share image with the portrait (1200x630, one English image for the three languages). Résumé: "AI-assisted" spacing and the "Front-end Development Supervisor" title fixed.
- Before publication: `astro check` 0 errors; unit 9/9; Playwright 293 passed / 15 skipped, plus Firefox in CI. The owner approved an 18-item manual checklist, including a real phone and the LinkedIn link.
- The 15 skips are intentional device or browser exclusions (desktop-only or mobile-only controls, keyboard Tab, Chromium-only clipboard permission, mouse drag); each of those tests runs on another project. Touch dragging in Curve Lab has no automated test and was checked by the owner.
- Public site: no console errors or failed requests; six case deep links per language; language selector; `#/` and `#/about`; copy email over HTTPS; résumé and share image identical to the repository; canonical, hreflang and sitemap; axe 0 violations on the page and an open case; no horizontal overflow from 320 to 1920 (Chromium and WebKit).
- Public Lighthouse, medians of 3 per language: 100 in all four categories, mobile and desktop; LCP about 1.4 s mobile and 0.33 to 0.37 s desktop; CLS up to 0.003. One English mobile run scored 94 in performance.
- Rollback: `git revert -m 1 04620c1` and push returns to the English-only release (not rehearsed for this commit).

## Known limitations
- No screen reader test and no INP measurement.
- Share previews on each network not tested; networks may cache the previous image.
- The résumé is in English only.

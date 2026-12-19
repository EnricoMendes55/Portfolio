# Validation log (Phase 4, preliminary)

Measured on the production build served locally (`npm run build && npm run preview`), Chrome headless, Lighthouse via `npx`, no network throttling beyond Lighthouse defaults. **These are lab results on localhost, not field data.** Re-run on a deployed preview before release.

| | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |
| Mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 20 ms |

Lighthouse notes (non-blocking): `forced-reflow-insight` (Curve Lab and header read layout once at init), `network-dependency-tree-insight`.

Other checks done
- `astro check`: 0 errors, 0 warnings, 0 hints. `npm run build`: passes.
- No horizontal overflow at 1440, 1280, 768, 390, 320 (script measured every element against the viewport).
- Legacy hash URLs rewritten correctly (`#/`, `#/about` verified in the production build).
- Console: no errors or warnings in the production build.
- Keyboard: mobile menu and case dialogs are native `<dialog>` (focus trap, Esc); language menu supports Esc and arrow keys.

Not yet done
- Manual screen reader pass (NVDA/VoiceOver), axe browser extension run, Safari and Firefox checks.
- INP (needs field or interaction trace). Real-device mobile test.
- Visual comparison with final photo and real screenshots.

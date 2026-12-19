# Enrico Mendes Vienhage, portfolio

Personal portfolio of a Frontend & UI Engineer. One landing page per language, built with Astro, TypeScript and Tailwind CSS, published on GitHub Pages.

- Live: https://enricomendes55.github.io/Portfolio/ (published from `main`).
- English only for now; Portuguese and Spanish are not translated yet.
- Open items before the release is considered complete: translations, a new share image, two résumé corrections and a final review (see `docs/QA-REPORT.md`).

## Run locally

Requires Node 22.23+ (CI uses Node 24).

```powershell
npm ci
npm run dev        # http://localhost:4321/Portfolio/
npm run build      # type-check (astro check) + static build into dist/
npm run preview    # serve dist/ exactly as GitHub Pages will
npm run check:release   # fails while placeholders or pending content remain
npm run test:unit       # Curve Lab easing maths (node:test, no dependency)
npm run test:e2e        # Playwright + axe against the production build under /Portfolio/
```

First run of the e2e suite: `npx playwright install chromium firefox webkit`. Details in `docs/TESTING.md`.

## Where things live

| Path | What |
|---|---|
| `src/content/en.ts` | All English copy, typed by `src/content/types.ts`. Every locale must satisfy the same type. |
| `src/i18n/locales.ts` | Locale registry. A locale is routed, listed in hreflang and clickable only when `enabled`. |
| `src/components/` | Sections and UI pieces (Header, Hero, Work, CaseDialogs, CurveLab...). |
| `src/scripts/` | The only client JavaScript (header, case dialogs, Curve Lab, reveal). |
| `src/styles/global.css` | Design tokens (`@theme`), fonts, base styles, buttons. |
| `src/config.ts` | Site switches: résumé path, share image, base path helpers. |
| `src/assets/photo/` | Drop `hero.*` and `about.*` here (the portraits). |
| `src/assets/shots/` | Drop `<case-slug>.*` / `client-1..4.*` (screenshots). |
| `scripts/og/` | Source and renderer of the social share image. |
| `docs/` | Architecture, pending content, legacy URL notes. |

## Engineering notes

- **Static-first.** Astro renders everything to HTML; the only client JavaScript is ~6 KB (header, case dialogs, Curve Lab, reveals). No framework runtime, no third-party scripts, no tracking.
- **Accessible by construction.** Native `<dialog>` for cases and the mobile menu, visible focus, keyboard alternatives to dragging, `prefers-reduced-motion` honoured in CSS and JS, essential content readable without JavaScript.
- **Design tokens** live in `src/styles/global.css` (`@theme`): palette, fluid type, spacing, motion durations and easings.
- **Curve Lab** (`src/scripts/curvelab.ts`) is a working `cubic-bezier` editor; its pure maths is in `src/scripts/easing.ts` and unit-tested.
- **AI-assisted development.** Built with Claude Code and ChatGPT; every change was reviewed, tested and approved by the author, who owns the decisions.
- **Intellectual property.** No proprietary code or confidential data is published. Screenshots show public pages only, with the author's individual contribution stated; the sites belong to their owners and no ownership is claimed.

Docs: `docs/ARCHITECTURE.md`, `docs/TESTING.md`, `docs/QA-REPORT.md` (Phase 6 findings and matrix), `docs/PUBLISHING.md` (release and rollback), `docs/CONTENT-PENDING.md`.

## Deployment

`.github/workflows/deploy.yml` deploys on push to `main` only. Pushing `redesign` never publishes. `.github/workflows/ci.yml` validates every pull request and non-`main` push (build, unit and e2e tests) and has no deploy permission.

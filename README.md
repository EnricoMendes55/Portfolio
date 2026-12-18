# Enrico Mendes Vienhage, portfolio

Personal portfolio of a Frontend & UI Engineer. One landing page per language, built with Astro, TypeScript and Tailwind CSS, published on GitHub Pages.

- Live (production, from `main`): https://enricomendes55.github.io/Portfolio/
- This branch (`redesign`) is the new version. It is **not published** and must not be merged without the release checklist (`docs/ARCHITECTURE.md`).

## Run locally

Requires Node 22.23+ (CI uses Node 24).

```powershell
npm ci
npm run dev        # http://localhost:4321/Portfolio/
npm run build      # type-check (astro check) + static build into dist/
npm run preview    # serve dist/ exactly as GitHub Pages will
npm run check:release   # fails while placeholders or pending content remain
```

## Where things live

| Path | What |
|---|---|
| `src/content/en.ts` | All English copy, typed by `src/content/types.ts`. Every locale must satisfy the same type. |
| `src/i18n/locales.ts` | Locale registry. A locale is routed, listed in hreflang and clickable only when `enabled`. |
| `src/components/` | Sections and UI pieces (Header, Hero, Work, CaseDialogs, CurveLab...). |
| `src/scripts/` | The only client JavaScript (header, case dialogs, Curve Lab, reveal). |
| `src/styles/global.css` | Design tokens (`@theme`), fonts, base styles, buttons. |
| `src/config.ts` | Site switches: résumé path, share image, base path helpers. |
| `src/assets/photo/` | Drop `hero.*` and `about.*` here to replace the placeholder portraits. |
| `src/assets/shots/` | Drop `<case-slug>.*` / `client-1..4.*` to replace screenshot placeholders. |
| `scripts/og/` | Source and renderer of the social share image. |
| `docs/` | Architecture, pending content, legacy URL notes. |

## Deployment

`.github/workflows/deploy.yml` deploys on push to `main` only. Pushing `redesign` never publishes.

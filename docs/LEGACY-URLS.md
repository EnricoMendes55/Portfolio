# Legacy URLs (Vue site, published from `main`)

The previous site was a Vue SPA with a **hash router** under `/Portfolio/`. Applications already sent use:

| URL | Behaviour in the new site |
|---|---|
| `https://enricomendes55.github.io/Portfolio/` | Serves the new English landing. |
| `https://enricomendes55.github.io/Portfolio/#/` | Same page. An inline script in `<head>` rewrites `#/` to the clean URL before first paint. |
| `/Portfolio/#/about`, `#/work`, `#/projects`, `#/skills`, `#/contact`... | Rewritten to the matching section id (`#about`, `#work`, `#capabilities`, `#contact`). Unknown keys fall back to the page top. |
| `/Portfolio/#home`, `#skills`, `#services`, `#process`, `#numbers` (old in-page anchors) | Mapped by the same table to `#top`, `#capabilities`, `#work`, `#capabilities`, `#top`. |
| `/Portfolio/favicon.svg` | Kept (new EMV mark). |
| `/Portfolio/resume.pdf` | **Existed and was outdated (Portuguese).** Removed on this branch on purpose. Restore the updated English résumé at this path before release so old links do not 404. |
| `/Portfolio/sitemap.xml`, `/Portfolio/robots.txt` | Regenerated (hreflang aware). |
| `/Portfolio/og-image.png` | Was referenced by the old meta tags but returned 404. Now generated (`scripts/og`). |

The old site stored the chosen language in `localStorage` (`locale`). The new site does not read it: language is decided by the URL only.
Map source: `src/layouts/Base.astro` (inline script).

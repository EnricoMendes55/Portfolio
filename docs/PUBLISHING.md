# Publishing and rollback (for Phase 7)

Nothing here has been executed. `main` still serves the old site.

## Preconditions
1. `npm run check:release` passes (photo, English résumé at `public/resume.pdf` and `SITE.resumePath`, screenshots or intentional placeholders removed, `TODO(confirm)` resolved).
2. CI (`ci.yml`) is green on the PR; `npx playwright test` green locally.
3. Owner approval in writing.

## Steps
1. Mark PR #1 ready for review; squash or merge into `main` (this triggers `deploy.yml`: `npm ci` → `astro check` → `astro build` → Pages artifact → deploy).
2. Verify `https://enricomendes55.github.io/Portfolio/` and `/Portfolio/#/`, `og-image.png` (200, image/png), `sitemap.xml`, `robots.txt`.
3. Refresh share previews (LinkedIn Post Inspector, X, Slack, WhatsApp). They cannot be validated before publication.
4. Run Lighthouse and `scripts/qa/screenshots.mjs` against the live URL.

## Rollback
- Fastest: `git revert -m 1 <merge-commit>` on `main` and push; the workflow redeploys the previous site (reference commit of the old site: `04dfd2e`).
- Or re-run the `Deploy to GitHub Pages` workflow from the old commit (`workflow_dispatch` on a branch/tag at `04dfd2e`).
- Do not force-push `main`.

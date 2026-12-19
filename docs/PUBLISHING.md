# Publishing and rollback

`main` still serves the previous site. Live reference: commit `04dfd2e`, tag `legacy-vue-live-2026-10-25`, last successful deploy run 40236343881.

## Preconditions
1. `npm run check:release` passes. `deploy.yml` runs it first, so a merge with missing materials fails before anything is published.
2. CI (`ci.yml`) is green on the PR.
3. Owner approval.

## Steps
1. Mark PR #1 ready and merge with a merge commit (one commit to revert). `deploy.yml` runs: install, release gate, type check, unit tests, end-to-end tests, build, Pages deploy.
2. Check that the run finished and note the deployed SHA.
3. In a clean browser session verify `/Portfolio/`, `/Portfolio/#/`, the résumé, `og-image.png`, `sitemap.xml` and `robots.txt`.
4. Refresh share previews (LinkedIn Post Inspector, X, Slack, WhatsApp).
5. Run Lighthouse (3 runs, desktop and mobile) and `scripts/qa/screenshots.mjs` against the live URL.

## Rollback
```
git switch main
git pull
git revert -m 1 <merge-commit>
git push
```
The push redeploys the previous site with its own original workflow. Drilled locally (December 2026): merge followed by revert gave a tree identical to `04dfd2e`.
Never force-push `main`. Do not rely on re-running old Actions runs (they expire) or on dispatching from a tag (the `github-pages` environment restricts branches).

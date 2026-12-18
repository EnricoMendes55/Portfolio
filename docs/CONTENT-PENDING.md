# Content and material still pending

## Blocking before publication
- **Photograph**: original, high resolution, warm light. Place as `src/assets/photo/hero.*` and `about.*`. The portrait is currently a neutral placeholder (not a real person).
- **Résumé**: updated English PDF. Set `SITE.resumePath` in `src/config.ts` (and restore `public/resume.pdf` for old links). Until then the UI shows a disabled "soon" state.
- **Screenshots**: permission to reproduce Apresenta.me client work. Needed: Baires Imóveis, then the four client sites. Place as `src/assets/shots/<slug>.*` and `client-1..4.*`.
- **Briefing-IA**: origin and authorization unresolved. Never linked or reused.

## To confirm (marked `TODO(confirm)` in `src/content/en.ts`)
- 55 Tech start date (shown as "Present" only).
- Your exact contribution to the Client Briefing Platform and the Performance & Analytics Dashboard (copy is deliberately generic).
- Education and course names (block hidden while `null`).
- Capability grouping (core / used in projects / complementary) is a proposal derived from project evidence. Review each item.
- Case 1 (Baires): problem/decision wording is minimal; add specifics you can verify.
- CRM: "in production use by the 55 Tech team since December 2026" is taken from the project roadmap and a successful daily backup run; README in that repo is outdated.

## Translations
PT-BR and ES start only after EN is approved. Diagram labels in `Diagram.astro` are English literals and must move into the content files with them.

# Content and material still pending

## Blocking before publication
- **Photograph**: original, high resolution, warm light. Place as `src/assets/photo/hero.*` and `about.*`. The portrait is currently a neutral placeholder.
- **Résumé**: updated English PDF as `public/resume.pdf`, then `SITE.resumePath = 'resume.pdf'`. The old site serves that URL, so publishing without it breaks an existing link. No résumé button is shown while the path is `null`.
- **`TODO(confirm)` items** below.

## Not blocking
- Client captures (Apresenta.me work) need permission. Until then Baires shows a layout labelled "Conceptual layout, not a screenshot" and the other sites are listed as links. To add them: `src/assets/shots/baires-imoveis.*` and `client-1..4.*` (all four).
- PT-BR and ES are not published; the language menu appears once a second locale is enabled.
- **Briefing-IA**: never linked or reused without authorization.

## To confirm (marked `TODO(confirm)` in `src/content/en.ts`)
- 55 Tech start date (shown as "Present" only).
- Your exact contribution to the Client Briefing Platform and the Performance & Analytics Dashboard (copy is deliberately generic).
- Education and course names (block hidden while `null`).
- Capability grouping (core / used in projects / complementary) is a proposal derived from project evidence. Review each item.
- Case 1 (Baires): problem/decision wording is minimal; add specifics you can verify.
- CRM: "in production use by the 55 Tech team since December 2026" is taken from the project roadmap and a successful daily backup run; README in that repo is outdated.

## Translations
PT-BR and ES start only after EN is approved. Diagram labels in `Diagram.astro` are English literals and must move into the content files with them.

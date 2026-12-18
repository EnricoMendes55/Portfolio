# Architecture and decisions

## Stack
Astro 7 (static output) + TypeScript (strict) + Tailwind CSS 4 (`@theme` tokens) + hand-written component CSS. No UI framework on the client. Client JavaScript is limited to four small modules in `src/scripts/` and is loaded only where used.

| Dependency | Why |
|---|---|
| `astro` | Static generation, islands, image optimization, typed content. |
| `tailwindcss` + `@tailwindcss/vite` | Token system (`@theme`) and the preflight reset. Most styling is component CSS on the tokens. |
| `@astrojs/check` + `typescript` | `astro check` runs in `npm run build`; a missing translation key is a compile error. |
| `@fontsource-variable/*` | Only the OFL font **files** (Bricolage Grotesque, Newsreader, Geist Mono) are copied into `src/assets/fonts/` with their licenses; `@font-face` is hand-written (Latin + Latin Extended only). The packages are build-time sources and can be dropped once the files are vendored. |

No animation library: CSS, SVG, the Web Animations API and IntersectionObserver are enough. GSAP was evaluated and rejected (no sequence needs a timeline).

## Rendering and URLs
- `base: '/Portfolio'`, `trailingSlash: 'always'`, site `https://enricomendes55.github.io`.
- One landing per language: `/` (EN), later `/pt-br/` and `/es/` (enabled in `src/i18n/locales.ts` when complete). No automatic language redirects.
- Hash anchors: `#top #work #experience #capabilities #about #contact`. Cases deep-link with `#case-<slug>`.
- Legacy URLs: see `docs/LEGACY-URLS.md`.

## Content model
`SiteContent` (src/content/types.ts) is the contract. Visual material is data-driven: each case declares a `visual` (screenshot frame or conceptual diagram), a caption and alt text. Screenshots use a structured placeholder with a fixed aspect ratio; adding `src/assets/shots/<slug>.png` swaps in the optimized image with no layout change.

## Components and behaviour
- **Header**: transparent at top, solid after 80 px, scrollspy via IntersectionObserver (`aria-current`), native `<dialog>` mobile menu, disclosure-pattern language menu.
- **Hero A**: portrait slot (`Portrait.astro`) masked into the background, logo-derived curve and datum line, headline reveal in CSS.
- **Work**: 2 featured cases, 4 engineering rows, client strip (scroll-snap with buttons). Each case opens a native `<dialog>` (focus trap, Esc, deep link, prev/next, section index).
- **Capabilities**: groups by area and evidence (core experience, used in real projects, complementary). Items link to the cases that show them. No levels, bars or percentages.
- **AI workflow**: 8-step line describing the actual process; it makes no claim of independent mastery.
- **Curve Lab**: SVG cubic-bezier editor whose default is the logo curve (`cubic-bezier(.7, 0, .3, 1)`). Pointer events, keyboard arrows, number fields, presets, copy CSS. Reduced motion: no automatic replay.

## Motion
Easing `--ease-out: cubic-bezier(.16, 1, .3, 1)`; durations 120/200/320/600/1100 ms. Only `transform` and `opacity` animate. Logo draw plays once per session. Everything is visible without JavaScript or animation; `prefers-reduced-motion` removes movement.

## Release checklist (before merging into main)
1. `npm run check:release` passes (résumé, photos, screenshots, content confirmations).
2. `public/resume.pdf` (the legacy URL) is restored with the **updated English résumé**, or an explicit decision is recorded.
3. Screenshot permissions for Apresenta.me work are confirmed.
4. Briefing-IA origin and authorization remain unresolved, so it stays out.
5. PT-BR and ES complete before their routes are enabled.
6. Lighthouse, axe and manual keyboard/screen-reader checks run on the deployed preview and recorded.
7. Logo trademark similarity search done.

# Phase 5 — visual refinement, motion and creative engineering

## Motion language
Tokens in `src/styles/global.css`: durations (`--dur-instant` 120 / `quick` 200 / `base` 320 / `enter` 600 / `line` 900 / `hero` 1100 ms), distances (`--dist-sm/md/lg`), `--stagger` 70 ms, easings (`--ease-out` is the same curve as the logo). Only `transform`, `opacity`, `clip-path` and SVG `stroke-dashoffset` animate. No library; no scroll hijacking.

| Purpose | Mechanism |
|---|---|
| Feedback (hover, focus, press) | CSS transitions ≤ 200 ms |
| Content reveal | `.reveal` variants: rise, `--line` (rule draws, title rises), `--mask` (image wipes in), `--stagger` (children cascade), `--rail` (vertical rule), `--draw` (SVG stroke) |
| Orientation | Header progress bar via CSS `animation-timeline: scroll()` (progressive; absent elsewhere) |
| Hero entry | CSS keyframes: line reveal, datum hairline, curve draw (content is in the DOM and readable without them) |
| Creative | Curve Lab: Web Animations API |

Reveals fire only when the element reaches the viewport (the earlier 2.5 s safety timer, which revealed everything off-screen, was removed). `prefers-reduced-motion` disables all of it.

## What changed
Hero: datum hairline sits on the second headline line's baseline; headline weight contrast (400 / 600 + serif italic); curve moved onto the portrait and hidden below 1180 px. Work: image wipe-in, editorial bleed alternating sides, hover "Open case" affordance, rows with a drawn rule. Experience: rail draws. Capabilities: stagger, aligned headings, more legible case chips. Contact: signature curve draws on arrival. Curve Lab: Reset, reading legend, text inputs accepting `0.7` and `0,7`, clamping, `touchstart` guard against page scroll, fixed overlapping dot loops, announcements for presets.

## Measured (lab, localhost, production build)
Lighthouse desktop and mobile: 100 / 100 / 100 / 100. Desktop LCP 0.3 s, mobile 0.9 s, CLS 0. dist ≈ 474 KB. No horizontal overflow at 1920, 1440, 1280, 1024, 768, 430, 390, 360, 320 (scripted). Not measured: INP, real devices, screen readers, Safari/Firefox.

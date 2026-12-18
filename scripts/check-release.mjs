#!/usr/bin/env node
/**
 * Release gate. Run `npm run check:release` before merging redesign into main.
 * It fails while any item that must not ship is still unresolved. It is NOT part of `npm run build`,
 * so development builds stay green.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const problems = [];
const cfg = readFileSync('src/config.ts', 'utf8');
const en = readFileSync('src/content/en.ts', 'utf8');

if (/resumePath:\s*null/.test(cfg)) problems.push('Résumé: SITE.resumePath is null. Add the updated English PDF to public/ and set the path.');
else {
  const m = cfg.match(/resumePath:\s*'([^']+)'/);
  if (m && !existsSync(`public/${m[1]}`)) problems.push(`Résumé: public/${m[1]} does not exist.`);
}
if (/ogImagePath:\s*null/.test(cfg)) problems.push('Share image: SITE.ogImagePath is null.');
if (!readdirSync('src/assets/photo').some((f) => /^hero\./.test(f))) problems.push('Photo: src/assets/photo/hero.* is missing (placeholder portrait in use).');
if (!readdirSync('src/assets/photo').some((f) => /^about\./.test(f))) problems.push('Photo: src/assets/photo/about.* is missing (placeholder portrait in use).');
const shots = readdirSync('src/assets/shots');
for (const slug of ['baires-imoveis', '55-tech-solutions', 'client-1', 'client-2', 'client-3', 'client-4']) if (!shots.some((f) => f.startsWith(`${slug}.`))) problems.push(`Screenshot: src/assets/shots/${slug}.* is missing (placeholder in use; needs permission to publish).`);
if (/TODO\(confirm\)/.test(en)) problems.push('Content: unresolved TODO(confirm) markers in src/content/en.ts (see docs/CONTENT-PENDING.md).');
if (/education:\s*null/.test(en)) problems.push('Content: education is null, so the block is hidden. Confirm it or accept the omission.');

if (problems.length) {
  console.error('\nRelease check FAILED:\n' + problems.map((p) => ` - ${p}`).join('\n') + '\n');
  process.exit(1);
}
console.log('Release check passed.');

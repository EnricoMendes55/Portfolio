// WCAG 2.x contrast for the approved palette and the token pairs used by the site. Usage: node scripts/qa/contrast.mjs
const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const bg = { obsidian: '#101010', surface: '#171717', graphite: '#1d1d1d', overlay: '#262626', placeholder: '#26211d' };
const fg = { ivory: '#f0ede7', secondary: '#b3b0aa', ash: '#96938e', champagne: '#d0aa73', 'border-control': '#6e6a64', border: '#46423d', 'on-accent text on champagne': null };
const rows = [];
for (const [bn, b] of Object.entries(bg)) for (const [fn, f] of Object.entries(fg)) if (f) rows.push([fn, bn, ratio(f, b)]);
rows.push(['on-accent (#101010) on champagne button', '#d0aa73', ratio('#101010', '#d0aa73')]);
rows.push(['on-accent on hover champagne (#e2c08c)', '#e2c08c', ratio('#101010', '#e2c08c')]);
rows.push(['on-accent on pressed champagne (#b58c57)', '#b58c57', ratio('#101010', '#b58c57')]);
console.log('foreground'.padEnd(44), 'background'.padEnd(14), 'ratio', ' text(4.5) ui(3)');
for (const [f, b, r] of rows) console.log(String(f).padEnd(44), String(b).padEnd(14), r.toFixed(2).padStart(5), r >= 4.5 ? ' PASS' : '  -  ', r >= 3 ? ' PASS' : ' FAIL');

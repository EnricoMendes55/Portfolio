/**
 * Scroll reveals (see global.css for the variants). Content is visible by default; the .js class hides
 * .reveal elements only until they enter the viewport. No timers: nothing is revealed off-screen,
 * so each element animates when the visitor actually reaches it.
 */
export function initReveal(): void {
  const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
  if (!els.length) return;
  els.filter((e) => e.classList.contains('reveal--stagger')).forEach((e) => Array.from(e.children).forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(i))));
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  els.forEach((e) => io.observe(e));
}

/** Scroll reveal. Content is visible by default; the .js class hides .reveal only until observed. */
export function initReveal(): void {
  const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
  if (!els.length) return;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  els.forEach((e) => io.observe(e));
  // Safety net: anything still hidden after 2.5s becomes visible (e.g. observer quirks).
  setTimeout(() => els.forEach((e) => e.classList.add('is-in')), 2500);
}

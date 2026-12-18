/**
 * Curve Lab: an editor for a CSS cubic-bezier easing whose default state is the EMV logo curve.
 * Plain SVG + pointer events + the Web Animations API (no library). Works with touch, mouse and keyboard;
 * number fields are the non-drag alternative. Reduced motion: replay jumps instead of animating.
 */
const BOX = { x0: 80, y0: 320, size: 240 }; // unit square in the 400x400 viewBox (y is flipped)
const Y_MIN = -0.33, Y_MAX = 1.33;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const round2 = (v: number) => Math.round(v * 100) / 100;
const px = (x: number) => BOX.x0 + x * BOX.size;
const py = (y: number) => BOX.y0 - y * BOX.size;

export function initCurveLab(root: HTMLElement): void {
  const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const svg = q<SVGSVGElement>('[data-svg]');
  const curve = q<SVGPathElement>('[data-curve]');
  const t1 = q<SVGPathElement>('[data-t1]');
  const t2 = q<SVGPathElement>('[data-t2]');
  const dot = q<SVGCircleElement>('[data-dot]');
  const handles = [q<SVGGElement>('[data-h="1"]'), q<SVGGElement>('[data-h="2"]')];
  const fields = Array.from(root.querySelectorAll<HTMLInputElement>('[data-field]'));
  const cssOut = q<HTMLElement>('[data-css]');
  const box = q<HTMLElement>('[data-box]');
  const dur = q<HTMLInputElement>('[data-dur]');
  const durOut = q<HTMLOutputElement>('[data-dur-out]');
  const status = q<HTMLElement>('[data-lab-status]');
  const presets = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-preset]'));
  const def: number[] = JSON.parse(root.dataset.default!);
  let v = [...def]; // x1 y1 x2 y2
  let anim: Animation | null = null;
  let run = 0; // generation counter: a new replay cancels the previous dot loop
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = () => `cubic-bezier(${v.map((n) => round2(n)).join(', ')})`;

  function render() {
    const [x1, y1, x2, y2] = v;
    curve.setAttribute('d', `M${px(0)} ${py(0)}C${px(x1)} ${py(y1)} ${px(x2)} ${py(y2)} ${px(1)} ${py(1)}`);
    t1.setAttribute('d', `M${px(0)} ${py(0)}L${px(x1)} ${py(y1)}`);
    t2.setAttribute('d', `M${px(1)} ${py(1)}L${px(x2)} ${py(y2)}`);
    handles[0].setAttribute('transform', `translate(${px(x1)} ${py(y1)})`);
    handles[1].setAttribute('transform', `translate(${px(x2)} ${py(y2)})`);
    handles.forEach((h, i) => {
      const x = round2(v[i * 2]), y = round2(v[i * 2 + 1]);
      h.setAttribute('aria-valuenow', String(x));
      h.setAttribute('aria-valuetext', `x ${x}, y ${y}`);
      h.setAttribute('aria-label', `Handle ${i + 1}: x ${x}, y ${y}. Arrow keys move it.`);
    });
    fields.forEach((f, i) => { if (document.activeElement !== f) f.value = String(round2(v[i])); });
    cssOut.textContent = css();
    presets.forEach((p) => p.setAttribute('aria-pressed', String(JSON.parse(p.dataset.preset!).every((n: number, i: number) => round2(n) === round2(v[i])))));
  }

  const trackWidth = () => root.querySelector<HTMLElement>('.lab__track')!.clientWidth - box.offsetWidth;
  function play() {
    anim?.cancel();
    const id = ++run;
    const d = Number(dur.value);
    if (reduce()) { box.style.transform = box.style.transform.includes('translateX(0') || !box.style.transform ? `translateX(${trackWidth()}px)` : 'translateX(0px)'; return; }
    anim = box.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${trackWidth()}px)` }], { duration: d, easing: css(), fill: 'both' });
    // The dot on the graph follows the real eased progress, so the curve and the motion stay linked.
    const start = performance.now();
    const tick = (now: number) => {
      if (!anim || id !== run) return;
      const p = clamp((now - start) / d, 0, 1);
      const eased = (anim.effect as KeyframeEffect).getComputedTiming().progress ?? p;
      dot.setAttribute('cx', String(px(p)));
      dot.setAttribute('cy', String(py(Number(eased))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function setV(next: number[], replay = true) {
    v = [clamp(next[0], 0, 1), clamp(next[1], Y_MIN, Y_MAX), clamp(next[2], 0, 1), clamp(next[3], Y_MIN, Y_MAX)];
    render();
    if (replay && !reduce()) play();
  }

  // Dragging (pointer events cover mouse, touch and pen).
  handles.forEach((h, i) => {
    h.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); // no page scroll while dragging a handle
    h.addEventListener('pointerdown', (e) => { h.setPointerCapture(e.pointerId); h.dataset.drag = '1'; e.preventDefault(); });
    h.addEventListener('pointermove', (e) => {
      if (h.dataset.drag !== '1') return;
      const r = svg.getBoundingClientRect();
      const sx = ((e.clientX - r.left) / r.width) * 400;
      const sy = ((e.clientY - r.top) / r.height) * 400;
      const next = [...v];
      next[i * 2] = round2((sx - BOX.x0) / BOX.size);
      next[i * 2 + 1] = round2((BOX.y0 - sy) / BOX.size);
      setV(next, false);
    });
    const end = (e: PointerEvent) => { if (h.dataset.drag === '1') { h.dataset.drag = '0'; h.releasePointerCapture(e.pointerId); if (!reduce()) play(); } };
    h.addEventListener('pointerup', end);
    h.addEventListener('pointercancel', end);
    h.addEventListener('keydown', (e) => {
      const stepSize = e.shiftKey ? 0.1 : 0.01;
      const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
      const m = d[e.key];
      if (!m) return;
      e.preventDefault();
      const next = [...v];
      next[i * 2] = round2(next[i * 2] + m[0] * stepSize);
      next[i * 2 + 1] = round2(next[i * 2 + 1] + m[1] * stepSize);
      setV(next, false);
    });
    h.addEventListener('keyup', (e) => { if (e.key.startsWith('Arrow') && !reduce()) play(); });
  });

  // Text fields accept "0.7" or "0,7"; out-of-range values are clamped on commit and flagged while typing.
  const parse = (t: string) => parseFloat(t.replace(',', '.'));
  fields.forEach((f, i) => f.addEventListener('input', () => {
    const n = parse(f.value);
    f.setAttribute('aria-invalid', String(Number.isNaN(n)));
    if (!Number.isNaN(n)) { const next = [...v]; next[i] = n; setV(next, false); }
  }));
  fields.forEach((f) => f.addEventListener('change', () => { f.setAttribute('aria-invalid', 'false'); f.value = String(round2(v[fields.indexOf(f)])); render(); if (!reduce()) play(); }));
  presets.forEach((p) => p.addEventListener('click', () => { setV(JSON.parse(p.dataset.preset!)); status.textContent = `${p.textContent}: ${css()}`; }));
  q('[data-reset]').addEventListener('click', () => { dur.value = '800'; durOut.textContent = '800 ms'; setV(def); status.textContent = `Reset: ${css()}`; });
  q('[data-replay]').addEventListener('click', play);
  dur.addEventListener('input', () => { durOut.textContent = `${dur.value} ms`; });

  const copyBtn = q<HTMLButtonElement>('[data-copy-css]');
  const copyLabel = q<HTMLElement>('[data-copy-css-label]');
  copyBtn.addEventListener('click', async () => {
    const text = `transition-timing-function: ${css()};`;
    const orig = copyLabel.textContent;
    try { await navigator.clipboard.writeText(text); copyLabel.textContent = '✓'; status.textContent = `Copied: ${text}`; }
    catch { status.textContent = 'Copy failed. Select the CSS text instead.'; }
    setTimeout(() => { copyLabel.textContent = orig; }, 1600);
  });

  render();
  // Draw the first replay only when the lab is visible, and never when reduced motion is requested.
  if ('IntersectionObserver' in window && !reduce()) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { play(); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(root);
  }
}

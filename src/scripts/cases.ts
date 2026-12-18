/**
 * Case dialogs: native <dialog> (focus trap, Esc, inert background), deep link via #case-<slug>,
 * previous/next navigation and an "on this case" index driven by IntersectionObserver.
 */
export function initCases(): void {
  const dialogs = Array.from(document.querySelectorAll<HTMLDialogElement>('dialog.case'));
  if (!dialogs.length) return;
  const bySlug = new Map(dialogs.map((d) => [d.dataset.case!, d]));
  let opener: HTMLElement | null = null;
  let current: HTMLDialogElement | null = null;
  let pushed = false; // true when this page opened the dialog by adding a history entry
  const hashFor = (slug: string) => `#case-${slug}`;

  function open(slug: string, from?: HTMLElement | null, push = true) {
    const dlg = bySlug.get(slug);
    if (!dlg) return;
    if (current && current !== dlg) { current.close(); }
    if (from) opener = from;
    current = dlg;
    if (!dlg.open) dlg.showModal();
    document.body.classList.add('is-locked');
    dlg.querySelector<HTMLElement>('[data-case-scroll]')!.scrollTop = 0;
    dlg.querySelector<HTMLElement>('[data-case-scroll]')!.focus({ preventScroll: true });
    observe(dlg);
    if (push && location.hash !== hashFor(slug)) { history.pushState(null, '', hashFor(slug)); pushed = true; }
  }

  function closeAll(fromHash = false) {
    if (current?.open) current.close();
    current = null;
    document.body.classList.remove('is-locked');
    if (!fromHash && location.hash.startsWith('#case-')) {
      // Closing should leave history as it was: step back over the entry we added, or replace a deep-link entry.
      if (pushed) history.back(); else history.replaceState(null, '', location.pathname + location.search);
    }
    pushed = false;
    opener?.focus({ preventScroll: true });
  }

  function step(dir: 1 | -1) {
    if (!current) return;
    const i = Number(current.dataset.index);
    const next = dialogs[(i + dir + dialogs.length) % dialogs.length];
    open(next.dataset.case!, null);
  }

  document.querySelectorAll<HTMLElement>('[data-case-open]').forEach((el) =>
    el.addEventListener('click', () => open(el.dataset.caseOpen!, el)),
  );
  dialogs.forEach((d) => {
    d.querySelectorAll('[data-case-close]').forEach((b) => b.addEventListener('click', () => closeAll()));
    d.querySelectorAll('[data-case-next]').forEach((b) => b.addEventListener('click', () => step(1)));
    d.querySelectorAll('[data-case-prev]').forEach((b) => b.addEventListener('click', () => step(-1)));
    // Native Esc closes the dialog; keep state and URL in sync.
    d.addEventListener('close', () => { if (current === d) closeAll(); });
    // Click on the backdrop (outside the panel) closes.
    d.addEventListener('click', (e) => { if (e.target === d) closeAll(); });
    // Index links scroll inside the dialog instead of changing the page hash.
    d.querySelectorAll<HTMLAnchorElement>('[data-index-link]').forEach((a) =>
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const target = d.querySelector<HTMLElement>(`#${CSS.escape(a.getAttribute('href')!.slice(1))}`);
        target?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }),
    );
  });

  // Active item in the index.
  let io: IntersectionObserver | null = null;
  function observe(dlg: HTMLDialogElement) {
    io?.disconnect();
    const links = Array.from(dlg.querySelectorAll<HTMLAnchorElement>('[data-index-link]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    const root = dlg.querySelector<HTMLElement>('[data-case-scroll]')!;
    io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => (l.getAttribute('href') === `#${(e.target as HTMLElement).id}` ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
      }),
      { root, rootMargin: '0px 0px -65% 0px' },
    );
    dlg.querySelectorAll('[data-section]').forEach((s) => io!.observe(s));
  }

  // Deep link and browser back/forward.
  const sync = () => {
    const m = location.hash.match(/^#case-(.+)$/);
    if (m && bySlug.has(m[1])) open(m[1], null, false);
    else if (current) closeAll(true);
  };
  window.addEventListener('hashchange', sync);
  window.addEventListener('popstate', sync);
  sync();
}

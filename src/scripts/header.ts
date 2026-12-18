/** Header behaviour: scrolled state, active section (scrollspy), mobile menu, language menus. */
export function initHeader(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;

  // 1. Scrolled state (after 80px). Passive listener, state only changes on threshold crossing.
  let scrolled = false;
  const onScroll = () => {
    const next = window.scrollY > 80;
    if (next !== scrolled) { scrolled = next; header.dataset.scrolled = String(next); }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // 2. Scrollspy. A section is active while it crosses the viewport's middle band.
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav]'));
  const sections = links.map((l) => document.getElementById(l.dataset.nav!)).filter((s): s is HTMLElement => !!s);
  const setActive = (id: string | null) => {
    links.forEach((l) => (l.dataset.nav === id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
    sections.forEach((s) => (s.id === id ? s.setAttribute('data-active', '') : s.removeAttribute('data-active')));
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive((e.target as HTMLElement).id); }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    const hero = document.getElementById('top');
    if (hero) new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(null); }), { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
  }

  // 3. Mobile menu (native dialog: focus trap and Esc come for free).
  const menu = document.querySelector<HTMLDialogElement>('[data-menu]');
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  if (menu && openBtn) {
    const lock = (on: boolean) => document.body.classList.toggle('is-locked', on);
    openBtn.addEventListener('click', () => { menu.showModal(); lock(true); });
    menu.querySelector('[data-menu-close]')?.addEventListener('click', () => menu.close());
    menu.querySelectorAll('[data-menu-link]').forEach((a) => a.addEventListener('click', () => menu.close()));
    menu.addEventListener('close', () => { lock(false); openBtn.focus({ preventScroll: true }); });
    // If the viewport grows past the mobile breakpoint while open, close it.
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => { if (m.matches && menu.open) menu.close(); });
  }

  // 4. Language menus (disclosure pattern: button + list of links; Esc and outside click close).
  document.querySelectorAll<HTMLElement>('[data-lang-menu]').forEach((root) => {
    const btn = root.querySelector<HTMLButtonElement>('.lang__btn')!;
    const list = root.querySelector<HTMLElement>('.lang__list')!;
    const close = (focus = false) => { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focus) btn.focus(); };
    const open = () => { list.hidden = false; btn.setAttribute('aria-expanded', 'true'); };
    btn.addEventListener('click', () => (list.hidden ? open() : close()));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !list.hidden) { e.stopPropagation(); close(true); }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !list.hidden) {
        const items = Array.from(list.querySelectorAll<HTMLElement>('a'));
        const i = items.indexOf(document.activeElement as HTMLElement);
        const next = e.key === 'ArrowDown' ? items[(i + 1) % items.length] : items[(i - 1 + items.length) % items.length];
        next?.focus(); e.preventDefault();
      }
    });
    document.addEventListener('click', (e) => { if (!root.contains(e.target as Node)) close(); });
    // Safari does not focus a button on click, so Escape may arrive at the body: listen on the document while open.
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !list.hidden) close(root.contains(document.activeElement) || document.activeElement === document.body); });
    root.addEventListener('focusout', (e) => { if (!root.contains((e as FocusEvent).relatedTarget as Node)) close(); });
  });
}

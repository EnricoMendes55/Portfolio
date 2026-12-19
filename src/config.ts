/**
 * Site-level switches that are not translated copy.
 * `scripts/check-release.mjs` fails the release check while any pending item is unresolved.
 */
export const SITE = {
  origin: 'https://enricomendes55.github.io',
  /** Path under the origin. Must match `base` in astro.config.mjs. */
  basePath: '/Portfolio',
  name: 'Enrico Mendes Vienhage',
  /**
   * Public path of the updated English résumé (PDF), relative to the site base, e.g. 'resume.pdf'.
   * null = not available yet: the UI shows a "soon" state instead of a link.
   * Never point this at a placeholder or an outdated file.
   */
  resumePath: 'resume.pdf' as string | null,
  /** Social share image (1200x630) relative to the site base. null = use no og:image. */
  ogImagePath: 'og-image.png' as string | null,
} as const;

/** Join a path onto the deployed base (works in dev and in production). */
export function withBase(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

export function absoluteUrl(path = ''): string {
  return `${SITE.origin}${SITE.basePath}/${path.replace(/^\//, '')}`;
}

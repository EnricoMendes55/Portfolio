import en from '@/content/en';
import es from '@/content/es';
import ptBr from '@/content/pt-br';
import type { SiteContent } from '@/content/types';

/**
 * Locale registry. A locale is only routed, listed in hreflang and clickable in the language
 * menu when `enabled` is true, so incomplete translations are never published.
 * To add a language: create src/content/<code>.ts (typed as SiteContent), set `enabled`,
 * and add src/pages/<path>/index.astro that renders <Landing locale="<code>" />.
 */
export type LocaleCode = 'en' | 'pt-br' | 'es';

export interface LocaleEntry {
  code: LocaleCode;
  /** BCP 47 tag for lang/hreflang. */
  tag: string;
  /** URL path segment ('' for the default locale). */
  path: string;
  label: string;
  enabled: boolean;
  content?: SiteContent;
}

export const defaultLocale: LocaleCode = 'en';

export const locales: Record<LocaleCode, LocaleEntry> = {
  en: { code: 'en', tag: 'en', path: '', label: 'English', enabled: true, content: en },
  'pt-br': { code: 'pt-br', tag: 'pt-BR', path: 'pt-br/', label: 'Português (BR)', enabled: true, content: ptBr },
  es: { code: 'es', tag: 'es', path: 'es/', label: 'Español', enabled: true, content: es },
};

export const enabledLocales = Object.values(locales).filter((l) => l.enabled);

export function getContent(code: LocaleCode): SiteContent {
  const c = locales[code].content;
  if (!c) throw new Error(`Locale "${code}" has no content yet`);
  return c;
}

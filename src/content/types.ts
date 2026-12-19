/**
 * Content contract. Every locale file (en.ts, later pt-br.ts and es.ts) must satisfy
 * `SiteContent`, so a missing key is a compile error (`astro check`), not a runtime gap.
 */
export type VisualKind = 'shot-realestate' | 'shot-tech' | 'diagram-architecture' | 'diagram-briefing' | 'diagram-dashboard' | 'diagram-crm';

export interface Link { label: string; href: string; external?: boolean }
export interface Fact { label: string; text: string }
export interface Metric { value: string; label: string }

export interface CaseContent {
  slug: string;
  kind: 'featured' | 'engineering';
  title: string;
  /** Short role line under the title. */
  /** Optional one-line headline shown above the summary. */
  headline?: string;
  role: string;
  /** Mono eyebrow in the dialog (company and position). */
  org: string;
  /** One-line summary used in lists and as the dialog lead. */
  summary: string;
  /** Three facts shown on featured cards. */
  facts: Fact[];
  /** Dialog sections (problem, decisions, constraints...). */
  sections: { id: string; title: string; paragraphs?: string[]; bullets?: string[] }[];
  metrics?: Metric[];
  metricsNote?: string;
  stack: string[];
  links: Link[];
  visual: VisualKind;
  /** URL label shown in the browser frame of screenshots. */
  frameUrl?: string;
  /** Caption for the visual (always used for illustrative material). */
  visualNote: string;
  /** Alt text for the visual (describes what is shown). */
  visualAlt: string;
}

export interface CapabilityItem { name: string; seenIn?: string[] }
export interface CapabilityGroup {
  title: string;
  description: string;
  items: CapabilityItem[];
}

export interface SiteContent {
  lang: string;           // <html lang>
  ogLocale: string;       // og:locale
  label: string;          // native language name
  meta: { title: string; description: string; ogAlt: string };
  ui: {
    skip: string;
    navLabel: string;
    nav: { id: string; label: string }[];
    resume: string;
    resumeSoon: string;
    resumeSoonNote: string;
    menuOpen: string;
    menuClose: string;
    language: string;
    languageSoon: string;
    backToTop: string;
    openCase: string;
    liveSite: string;
    nextCase: string;
    prevCase: string;
    closeCase: string;
    caseOf: string;           // "Case {n} / {total}"
    onThisCase: string;
    caseNav: string;
    featured: string;
    engineering: string;
    copy: string;
    copied: string;
    copyFailed: string;
    seenIn: string;
    illustrative: string;
    overview: string;
    stack: string;
    stripPrev: string;
    stripNext: string;
    newTab: string;
    homeLabel: string;
    /** Alt text of a client-site capture; {name} is replaced. */
    siteAlt: string;
  };
  hero: {
    eyebrow: string;
    headA: string;
    headB: string;
    headEm: string;
    role: string;
    lead: string;
    ctaWork: string;
    ctaResume: string;
    ctaContact: string;
    proof: string[];
    proofNote: string;
    availability: string;
    photoAlt: string;
    figure: string;
  };
  work: {
    title: string; note: string;
    featuredLabel: string; engineeringLabel: string;
    cases: CaseContent[];
    more: { title: string; note: string; scrollHint: string; credit: string; items: { name: string; url: string; label: string; role: string }[]; placeholderNote: string };
  };
  experience: {
    title: string; note: string;
    company: string; period: string;
    roles: { title: string; period: string; text: string; current?: boolean }[];
    own: { title: string; org: string; period: string; text: string };
  };
  capabilities: {
    title: string; note: string;
    groups: CapabilityGroup[];
    ai: {
      eyebrow: string; title: string; caption: string;
      steps: { name: string; detail: string }[];
      tools: string;
    };
  };
  curveLab: {
    eyebrow: string; title: string; text: string;
    labels: { x1: string; y1: string; x2: string; y2: string; duration: string; replay: string; reset: string; copyCss: string; presets: string };
    presets: { name: string; value: [number, number, number, number] }[];
    hint: string;
    keyboardHint: string;
    legend: string[];
    logoPreset: string;
    legendLabel: string;
    rangeHint: string;
    handle: string;        // "Handle {n}"
    handleState: string;   // "... {n} ... {x} ... {y}"
    copied: string;        // "... {css}"
    copyFailed: string;
    resetStatus: string;   // "... {css}"
  };
  diagrams: {
    architecture: { layers: string[]; notes: string[] };
    briefing: { individual: string; link: string; steps: string; note: string };
    dashboard: { tiles: [string, string][]; volume: string; trend: string; note: string };
    crm: { browser: string; app: string; services: string[]; ci: string; quality: string; tests: string; note: string };
  };
  about: {
    title: string; note: string;
    lead: string; body: string;
    languagesTitle: string; languages: { name: string; level: string }[];
    educationTitle: string; /** null until verified from documents; the block is then omitted. */ education: string[] | null;
    photoAlt: string;
  };
  contact: {
    eyebrow: string; headA: string; headEm: string;
    email: string;
    links: Link[];
    emailLabel: string;
  };
  footer: { rights: string; colophon: string };
}

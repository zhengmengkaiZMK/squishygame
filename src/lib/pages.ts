import { allPages } from 'content-collections';
import type { Page } from 'content-collections';
import { baseLocale, getLocale, type Locale } from '@/lib/locale';

export type PageDoc = Page & { locale: Locale; slug: string };

export function getPageBySlug(
  slug: string,
  locale: Locale = getLocale()
): PageDoc | undefined {
  const pages = allPages as PageDoc[];
  return (
    pages.find((p) => p.slug === slug && p.locale === locale) ??
    pages.find((p) => p.slug === slug && p.locale === baseLocale)
  );
}

export function getPageLocales(slug: string): Locale[] {
  return (allPages as PageDoc[])
    .filter((item) => item.slug === slug)
    .map((item) => item.locale);
}

/**
 * Legal pages (privacy/terms/cookie) with admin override support:
 * LEGAL_<SLUG>_MD_<LOCALE> site settings take precedence over the static
 * content-collections markdown.
 */
const LEGAL_TITLES: Record<string, Record<string, string>> = {
  privacy: { zh: '隐私政策', en: 'Privacy Policy' },
  terms: { zh: '服务条款', en: 'Terms of Service' },
  cookie: { zh: 'Cookie 政策', en: 'Cookie Policy' },
};

const LEGAL_DESCRIPTIONS: Record<string, Record<string, string>> = {
  privacy: {
    zh: '我们如何收集、使用和保护您的个人信息。',
    en: 'How we collect, use, and protect your personal information.',
  },
  terms: {
    zh: '使用本服务的条款与条件。',
    en: 'The terms and conditions for using this service.',
  },
  cookie: {
    zh: '本站如何使用 Cookie 及您的选择。',
    en: 'How this site uses cookies and your choices.',
  },
};

export async function getLegalPage(
  slug: 'privacy' | 'terms' | 'cookie'
): Promise<PageDoc | undefined> {
  const locale = getLocale();
  const { getLegalPageOverride } = await import('@/settings/content');
  const override =
    (await getLegalPageOverride(slug, locale)) ??
    (await getLegalPageOverride(slug, baseLocale));
  if (!override) return getPageBySlug(slug);

  const usedLocale: Locale = locale as Locale;
  return {
    slug,
    locale: usedLocale,
    title: LEGAL_TITLES[slug]?.[locale] ?? LEGAL_TITLES[slug]?.en ?? slug,
    description:
      LEGAL_DESCRIPTIONS[slug]?.[locale] ?? LEGAL_DESCRIPTIONS[slug]?.en ?? '',
    content: override,
  } as PageDoc;
}

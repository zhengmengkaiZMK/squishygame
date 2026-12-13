import {
  getLocale,
  setLocale,
  deLocalizeUrl,
} from '@/locale/paraglide/runtime';
import { base } from './catalog';

export const languages = {
  en: { name: 'English', short: 'EN', tag: 'en-US' },
  zh: { name: '简体中文', short: '中文', tag: 'zh-CN' },
  pt: { name: 'Português', short: 'PT', tag: 'pt' },
  ja: { name: '日本語', short: '日本語', tag: 'ja' },
  es: { name: 'Español', short: 'ES', tag: 'es' },
  fr: { name: 'Français', short: 'FR', tag: 'fr' },
} as const;
type Language = keyof typeof languages;
export const codes = Object.keys(languages) as Language[];
export const language = (): Language => {
  const code = getLocale();
  return Object.hasOwn(languages, code) ? (code as Language) : 'en';
};
export const languageTag = () => languages[language()].tag;

// Only the selected translation is loaded. The request locale stays in Paraglide's async context.
const messages = new Map<string, Record<string, string>>();
const bundles = import.meta.glob<Record<string, string>>(
  './translations/*.json',
  { import: 'default' }
);
export async function loadCopy(code: string) {
  const load = bundles['./translations/' + code + '.json'];
  if (load && !messages.has(code)) messages.set(code, await load());
}
export function tr(key: string, ...values: (string | number)[]) {
  const text = messages.get(language())?.[key] ?? key;
  return values.length
    ? text.replace(/\{(\d+)\}/g, (_, idx) => String(values[idx]))
    : text;
}
export function pageUrl(path: string, code = language()) {
  if (code === 'en' || !path.startsWith('/') || path.startsWith('//'))
    return path;
  return '/' + code + path;
}
export function languageLinks(
  path: string,
  available: readonly string[] = codes,
  canonical = language()
) {
  return [
    { rel: 'canonical', href: base + pageUrl(path, canonical) },
    ...codes
      .filter((code) => available.includes(code))
      .map((code) => ({
        rel: 'alternate',
        hrefLang: languages[code].tag,
        href: base + pageUrl(path, code),
      })),
    {
      rel: 'alternate',
      hrefLang: 'x-default',
      href: base + pageUrl(path, available.includes('en') ? 'en' : canonical),
    },
  ];
}
export function switchLanguage(value: string) {
  if (!Object.hasOwn(languages, value)) return;
  const url = deLocalizeUrl(new URL(location.href));
  void setLocale(value as Language, { reload: false });
  location.assign(
    pageUrl(url.pathname, value as Language) + url.search + url.hash
  );
}

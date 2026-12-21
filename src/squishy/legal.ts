import { language } from './language';
import { tosDocs } from './legal-tos';
import { privacyDocs } from './legal-privacy';

export type LegalSection = { h: string; p?: string[]; li?: string[] };
export type LegalDoc = {
  title: string;
  updated: string;
  sections: LegalSection[];
};
type Locale = 'en' | 'zh' | 'ja' | 'es' | 'fr' | 'pt';

export function tosDoc(): LegalDoc {
  const docs = tosDocs as Record<Locale, LegalDoc>;
  return docs[language()] ?? tosDocs.en;
}
export function privacyDoc(): LegalDoc {
  const docs = privacyDocs as Record<Locale, LegalDoc>;
  return docs[language()] ?? privacyDocs.en;
}

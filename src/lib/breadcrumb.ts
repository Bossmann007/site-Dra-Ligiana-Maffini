import { nav } from '../data/site';
import { careNav, localizedPath, pageFromPath, translations, type Locale } from '../data/i18n';

export type Crumb = { name: string; path: string };

/** One trail for both the BreadcrumbList schema and the visible nav. Area pages get Home > Areas > page. */
export function breadcrumbTrail(locale: Locale, path: string, title: string): Crumb[] {
  const page = pageFromPath(path);
  const label = (index: 0 | 2) => (locale === 'pt-BR' ? nav[index].label : translations[locale].nav[index]);
  const trail: Crumb[] = [{ name: label(0), path: localizedPath(locale, 'home') }];
  if (careNav.some((item) => item.page === page)) trail.push({ name: label(2), path: localizedPath(locale, 'specialties') });
  if (page !== 'home') trail.push({ name: title, path });
  return trail;
}

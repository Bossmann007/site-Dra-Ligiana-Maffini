import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { localeFromPath, pageFromPath, type PageId } from '../data/i18n';

/** D9: sitemap <lastmod> is the last commit date of the page's source files; unknown means no <lastmod>. */
const ptSources: Partial<Record<PageId, string[]>> = {
  home: ['src/pages/index.astro'],
  about: ['src/pages/sobre.astro'],
  specialties: ['src/pages/especialidades/index.astro'],
  approach: ['src/pages/abordagem.astro'],
  contact: ['src/pages/contato.astro'],
  firstVisit: ['src/pages/primeira-consulta.astro', 'src/data/onboarding.ts'],
  pillars: ['src/pages/pilares/index.astro'],
  privacy: ['src/pages/privacidade.astro'],
};
const careSources = [
  'src/pages/[slug].astro',
  'src/components/SpecialtyPage.astro',
  'src/data/specialties.ts',
  'src/data/evidence.ts',
];

export function sourcesFor(url: string): string[] {
  const path = new URL(url).pathname;
  const page = pageFromPath(path);
  if (!page) return [];
  if (localeFromPath(path) !== 'pt-BR') {
    return [page === 'home' ? 'src/pages/[lang]/index.astro' : 'src/pages/[lang]/[slug].astro', 'src/data/i18n.ts'];
  }
  return ptSources[page] ?? careSources;
}

const git = (cwd: string, args: string[]) =>
  execFileSync('git', ['--literal-pathspecs', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

/**
 * Returns the committer date (ISO 8601) of the newest commit touching `files`, or undefined when git or the
 * history is missing. In a shallow clone a boundary commit looks like it added every file, so its date is
 * treated as unknown instead of being emitted as a fake date.
 */
export function lastCommitDate(cwd: string, files: string[]): string | undefined {
  if (!files.length) return undefined;
  try {
    const [hash, date] = git(cwd, ['log', '-1', '--format=%H %cI', '--', ...files]).split(' ');
    if (!hash || !date) return undefined;
    const shallowFile = resolve(cwd, git(cwd, ['rev-parse', '--git-path', 'shallow']));
    if (existsSync(shallowFile) && readFileSync(shallowFile, 'utf8').split('\n').includes(hash)) return undefined;
    return date;
  } catch {
    return undefined;
  }
}

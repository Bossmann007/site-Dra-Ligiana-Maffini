#!/usr/bin/env node
/**
 * Post-build checks for SiteLili v2 SEO/a11y gates.
 * Run after `npm run build`. Exit 1 on failure.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const root = dist.pathname;
const failures = [];

function fail(msg) {
  failures.push(msg);
}

function walkHtml(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkHtml(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

if (!existsSync(root)) fail('dist/ missing — run npm run build first');

if (existsSync(join(root, 'sobre.md'))) fail('dist/sobre.md must not ship');
if (!existsSync(join(root, '404.html'))) fail('dist/404.html missing');
if (!existsSync(join(root, 'og.jpg'))) fail('dist/og.jpg missing');

const sobre = join(root, 'sobre', 'index.html');
if (existsSync(sobre)) {
  const html = readFileSync(sobre, 'utf8');
  if (!html.includes('rel="canonical" href="https://www.draligianamaffini.com.br/sobre/"')) {
    fail('sobre canonical must end with trailing slash');
  }
  if (html.includes('lastReviewed')) fail('lastReviewed must not appear in HTML');
  if (!html.includes('"@graph"') && !html.includes('"@graph":')) {
    // JSON.stringify may escape differently
    if (!html.includes('@graph')) fail('JSON-LD @graph missing on /sobre/');
  }
}

const home = join(root, 'index.html');
if (existsSync(home)) {
  const html = readFileSync(home, 'utf8');
  if (!html.includes('Médica de Família em Curitiba')) fail('home title intent missing');
  if (!html.includes('/medicina-do-estilo-de-vida/')) fail('home missing MEV internal link');
  if (!html.includes('og:image:width')) fail('og:image:width missing on home');
  if (!html.includes('/og.jpg')) fail('og.jpg not referenced on home');
  if (!html.includes('og:locale')) fail('og:locale missing on home');
  if (html.includes('data-service-expand')) fail('home still has service-expand toggle');
  if (!html.includes('MedicalBusiness')) fail('home JSON-LD missing MedicalBusiness');
  if (!html.includes('Physician')) fail('home JSON-LD missing Physician');
  if (!html.includes('areaServed')) fail('home JSON-LD missing areaServed');
  if (!html.includes('São José dos Pinhais')) fail('home JSON-LD missing metro city');
  if (!html.includes('Região Metropolitana de Curitiba')) fail('home JSON-LD missing RMC areaServed');
  if (html.includes('"areaServed":"BR"')) fail('areaServed must not be country-only BR');
  if (html.includes('"@type":"GeoCoordinates"')) fail('do not invent GeoCoordinates');
  if (!html.includes('https://schema.org/PrimaryCare')) fail('home JSON-LD missing PrimaryCare medicalSpecialty');
  if (html.includes('LifestyleMedicine')) fail('home JSON-LD must not invent LifestyleMedicine');
  if (!html.includes('knowsAbout')) fail('home JSON-LD missing knowsAbout');
  for (const topic of [
    'Medicina de Família e Comunidade em Curitiba',
    'Medicina do Estilo de Vida em Curitiba',
    'Prevenção e atenção primária em Curitiba',
    'Saúde da mulher 40+ em Curitiba',
    'Menopausa em Curitiba',
    'Emagrecimento clínico em Curitiba',
    'Longevidade e envelhecimento saudável em Curitiba',
  ]) {
    if (!html.includes(topic)) fail(`home JSON-LD knowsAbout missing: ${topic}`);
  }
  for (const cta of [
    'Medicina de família em Curitiba →',
    'Abordagem em medicina do estilo de vida em Curitiba →',
    'Prevenção e atenção primária em Curitiba →',
    'Saúde da mulher 40+ em Curitiba →',
    'Menopausa em Curitiba →',
    'Emagrecimento clínico em Curitiba →',
    'Longevidade em Curitiba →',
  ]) {
    if (!html.includes(cta)) fail(`home missing specialty card CTA: ${cta}`);
  }
}

if (!existsSync(join(root, 'sitemap-index.xml'))) fail('sitemap-index.xml missing');
if (!existsSync(join(root, 'llms.txt'))) fail('llms.txt missing');

const contato = join(root, 'contato', 'index.html');
if (existsSync(contato)) {
  const html = readFileSync(contato, 'utf8');
  if (!html.includes('Rua Zeila Moura dos Santos, 101, sala 503')) fail('contato NAP street missing');
  if (!html.includes('região metropolitana')) fail('contato missing região metropolitana copy');
  if (!html.includes('Quem mora na região metropolitana')) fail('contato local FAQ missing');
  if (!html.includes('A teleconsulta serve para quem está em Curitiba')) fail('contato teleconsulta FAQ missing');
  if (!html.includes('Quais temas a Dra. Ligiana atende em Curitiba')) fail('contato specialty FAQ missing');
}

const menopausa = join(root, 'menopausa', 'index.html');
if (existsSync(menopausa)) {
  const html = readFileSync(menopausa, 'utf8');
  const h2 = (html.match(/<h2\b/g) || []).length;
  if (h2 < 3) fail(`menopausa expected ≥3 h2 sections, found ${h2}`);
}

const mev = join(root, 'medicina-do-estilo-de-vida', 'index.html');
if (existsSync(mev)) {
  const html = readFileSync(mev, 'utf8');
  for (const phrase of [
    'Medicina do estilo de vida em Curitiba',
    'Médica de família com abordagem em medicina do estilo de vida em Curitiba',
    'não especialidade CRM',
    'Quem é a médica com abordagem em medicina do estilo de vida em Curitiba',
    'Medicina do estilo de vida é uma especialidade no CRM',
    'Qual a diferença entre médica de família e medicina do estilo de vida',
  ]) {
    if (!html.includes(phrase)) fail(`MEV page missing phrase: ${phrase}`);
  }
  if (html.includes('LifestyleMedicine')) fail('MEV must not use fake LifestyleMedicine specialty code');
  if (html.includes('Título de Especialista em Medicina do Estilo de Vida')) {
    fail('MEV must not be announced as CRM specialist title');
  }
} else {
  fail('dist/medicina-do-estilo-de-vida/index.html missing');
}

const specialtySeo = [
  {
    slug: 'medicina-de-familia',
    core: 'Medicina de família em Curitiba',
    intent: 'Quem é a médica de família em Curitiba',
  },
  {
    slug: 'medicina-do-estilo-de-vida',
    core: 'medicina do estilo de vida em Curitiba',
    intent: 'Quem é a médica com abordagem em medicina do estilo de vida em Curitiba',
  },
  {
    slug: 'prevencao',
    core: 'Prevenção e atenção primária em Curitiba',
    intent: 'Quem faz prevenção e atenção primária em Curitiba',
  },
  {
    slug: 'saude-da-mulher',
    core: 'Saúde da mulher 40+ em Curitiba',
    intent: 'Quem atende saúde da mulher 40+ em Curitiba',
  },
  {
    slug: 'menopausa',
    core: 'Menopausa em Curitiba',
    intent: 'Quem acompanha menopausa em Curitiba',
  },
  {
    slug: 'emagrecimento',
    core: 'Emagrecimento clínico em Curitiba',
    intent: 'Quem faz acompanhamento de emagrecimento em Curitiba',
  },
  {
    slug: 'longevidade',
    core: 'Longevidade em Curitiba',
    intent: 'Quem atende longevidade em Curitiba',
  },
];

for (const { slug, core, intent } of specialtySeo) {
  const file = join(root, slug, 'index.html');
  if (!existsSync(file)) {
    fail(`dist/${slug}/index.html missing`);
    continue;
  }
  const html = readFileSync(file, 'utf8');
  for (const phrase of ['Dra. Ligiana', 'Curitiba', core, intent]) {
    if (!html.includes(phrase)) fail(`${slug} missing phrase: ${phrase}`);
  }
}

const especialidades = join(root, 'especialidades', 'index.html');
if (existsSync(especialidades)) {
  const html = readFileSync(especialidades, 'utf8');
  for (const phrase of [
    'Medicina de família em Curitiba',
    'Abordagem em medicina do estilo de vida em Curitiba',
    'Prevenção e atenção primária em Curitiba',
    'Saúde da mulher 40+ em Curitiba',
    'Menopausa em Curitiba',
    'Emagrecimento clínico em Curitiba',
    'Longevidade em Curitiba',
    'Quais áreas a Dra. Ligiana atende em Curitiba',
  ]) {
    if (!html.includes(phrase)) fail(`especialidades missing phrase: ${phrase}`);
  }
} else {
  fail('dist/especialidades/index.html missing');
}

const pages = existsSync(root) ? walkHtml(root) : [];
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const m = html.match(/rel="canonical" href="([^"]+)"/);
  if (!m && file === join(root, '404.html')) continue;
  if (!m) {
    fail(`no canonical in ${file}`);
    continue;
  }
  const href = m[1];
  if (!href.endsWith('/')) fail(`canonical without trailing slash: ${href} (${file})`);
  const relative = file.slice(root.length).replace(/^\//, '').replace(/\/index\.html$/, '/');
  const language = relative.match(/^(en|de|it|fr|es)\//)?.[1];
  if (language) {
    const expectedUrl = `https://www.draligianamaffini.com.br/${relative}`;
    if (!html.includes(`<html lang="${language}"`)) fail(`${relative} has wrong html language`);
    if (href !== expectedUrl) fail(`${relative} canonical differs from its URL`);
  }
}

const origin = 'https://www.draligianamaffini.com.br';
const expectedSitemap = [
  `${origin}/`,
  `${origin}/sobre/`,
  `${origin}/especialidades/`,
  `${origin}/abordagem/`,
  `${origin}/contato/`,
  `${origin}/primeira-consulta/`,
  `${origin}/pilares/`,
  `${origin}/privacidade/`,
  `${origin}/medicina-de-familia/`,
  `${origin}/medicina-do-estilo-de-vida/`,
  `${origin}/prevencao/`,
  `${origin}/saude-da-mulher/`,
  `${origin}/menopausa/`,
  `${origin}/emagrecimento/`,
  `${origin}/longevidade/`,
  `${origin}/en/`,
  `${origin}/en/about/`,
  `${origin}/en/contact/`,
  `${origin}/en/family-medicine/`,
  `${origin}/de/`,
  `${origin}/de/ueber-uns/`,
  `${origin}/de/kontakt/`,
  `${origin}/de/familienmedizin/`,
  `${origin}/it/`,
  `${origin}/it/chi-siamo/`,
  `${origin}/it/contatti/`,
  `${origin}/it/medicina-di-famiglia/`,
];

function sitemapLocs() {
  const locs = [];
  for (const name of readdirSync(root)) {
    if (!name.startsWith('sitemap') || !name.endsWith('.xml')) continue;
    const xml = readFileSync(join(root, name), 'utf8');
    for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      if (!match[1].endsWith('.xml')) locs.push(match[1]);
    }
  }
  return locs.sort();
}

if (existsSync(root)) {
  const locs = sitemapLocs();
  const expected = [...expectedSitemap].sort();
  if (locs.join('\n') !== expected.join('\n')) {
    const missing = expected.filter((url) => !locs.includes(url));
    const extra = locs.filter((url) => !expected.includes(url));
    fail(`sitemap mismatch missing=${missing.join(',') || '-'} extra=${extra.join(',') || '-'}`);
  }
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
    const robots = html.match(/name="robots" content="([^"]+)"/)?.[1] ?? '';
    if (!canonical) continue;
    const listed = locs.includes(canonical);
    if (robots.startsWith('noindex') && listed) fail(`noindex URL in sitemap: ${canonical}`);
    if (robots.startsWith('index') && !listed) fail(`indexable URL missing from sitemap: ${canonical}`);
  }
}

function hreflangs(html) {
  return [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((match) => match[1]);
}

const hreflangCases = [
  { file: join(root, 'index.html'), langs: ['pt-BR', 'en', 'de', 'it', 'x-default'] },
  { file: join(root, 'menopausa', 'index.html'), langs: ['pt-BR', 'x-default'] },
  { file: join(root, 'en', 'index.html'), langs: ['pt-BR', 'en', 'de', 'it', 'x-default'] },
  { file: join(root, 'fr', 'index.html'), langs: ['pt-BR', 'en', 'de', 'it', 'x-default'] },
  { file: join(root, 'en', 'menopause', 'index.html'), langs: ['pt-BR', 'x-default'] },
];
for (const { file, langs } of hreflangCases) {
  if (!existsSync(file)) continue;
  const found = hreflangs(readFileSync(file, 'utf8')).sort();
  const want = [...langs].sort();
  if (found.join(',') !== want.join(',')) fail(`${file} hreflang ${found.join(',')} expected ${want.join(',')}`);
}

const robotsCases = [
  [join(root, 'fr', 'index.html'), 'noindex, follow'],
  [join(root, 'es', 'index.html'), 'noindex, follow'],
  [join(root, 'en', 'menopause', 'index.html'), 'noindex, follow'],
  [join(root, 'en', 'index.html'), 'index, follow'],
  [join(root, 'en', 'family-medicine', 'index.html'), 'index, follow'],
  [join(root, 'menopausa', 'index.html'), 'index, follow'],
  [join(root, 'primeira-consulta', 'index.html'), 'index, follow'],
];
for (const [file, robots] of robotsCases) {
  if (!existsSync(file)) {
    fail(`missing ${file}`);
    continue;
  }
  const html = readFileSync(file, 'utf8');
  if (!html.includes(`name="robots" content="${robots}"`)) fail(`${file} robots expected ${robots}`);
}

const primeira = join(root, 'primeira-consulta', 'index.html');
if (existsSync(primeira)) {
  const html = readFileSync(primeira, 'utf8');
  if (!html.includes('rel="canonical" href="https://www.draligianamaffini.com.br/primeira-consulta/"')) {
    fail('primeira-consulta canonical missing');
  }
  if (!html.includes('Sua primeira consulta')) fail('primeira-consulta guide heading missing');
  if (html.includes('<form')) fail('primeira-consulta must not collect patient data');
}

if (existsSync(home)) {
  const html = readFileSync(home, 'utf8');
  if (!/<a href="\/primeira-consulta\/"[^>]*>\s*Primeira consulta\? Veja como funciona/.test(html)) {
    fail('home missing plain "Primeira consulta" link (PR 2a: link, no modal)');
  }
}

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  for (const h1 of html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/g) || []) {
    if (h1.includes('CRM/PR')) fail(`CRM remains inside h1: ${file}`);
  }
}

for (const language of ['en', 'de', 'it', 'fr', 'es']) {
  if (!existsSync(join(root, language, 'index.html'))) fail(`${language} homepage missing`);
}

for (const language of ['', 'en', 'de', 'it', 'fr', 'es']) {
  const file = join(root, language, 'index.html');
  const html = readFileSync(file, 'utf8');
  if (!html.includes('data-first-visit-dialog')) fail(`onboarding dialog missing: ${language || 'pt-BR'}`);
  if (!html.includes('data-first-visit-whatsapp')) fail(`onboarding WhatsApp link missing: ${language || 'pt-BR'}`);
  if ((html.match(/data-href="\/[^"]*"/g) ?? []).length !== 8) fail(`onboarding read targets: expected 8 (${language || 'pt-BR'})`);
  if (html.includes('<form')) fail(`onboarding must not collect patient data: ${language || 'pt-BR'}`);
  const layoutScript = html.match(/src="(\/_astro\/BaseLayout[^"]+\.js)"/)?.[1];
  if (!layoutScript) fail(`layout script missing: ${language || 'pt-BR'}`);
  else {
    const script = readFileSync(join(root, layoutScript.slice(1)), 'utf8');
    if (!script.includes('data-first-visit-dialog')) {
      fail(`first-visit opener missing from layout script: ${language || 'pt-BR'}`);
    }
    if (language === '') {
      if (!script.includes('data-first-visit-open')) fail('first-visit trigger handler missing from layout script');
      if (script.includes('lang==="pt-BR"||') || script.includes("lang==='pt-BR'||")) {
        fail('first-visit guide still auto-opens on the Portuguese home');
      }
    }
  }
}

const redirects = readFileSync(join(root, '_redirects'), 'utf8');
if (/\/primeira-consulta\/\s+\//.test(redirects)) fail('primeira-consulta must not redirect to the home');
for (const path of [
  'primeira-consulta', 'en/first-visit', 'de/erster-termin',
  'it/prima-visita', 'fr/premiere-consultation', 'es/primera-consulta',
]) {
  if (!existsSync(join(root, path, 'index.html'))) fail(`first-visit page missing: ${path}`);
}

for (const slug of ['medicina-de-familia', 'medicina-do-estilo-de-vida', 'prevencao', 'saude-da-mulher', 'menopausa', 'emagrecimento', 'longevidade']) {
  const file = join(root, slug, 'index.html');
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  if (!html.includes('Dados e fontes')) fail(`${slug} missing "Dados e fontes" section`);
  const externalSources = (html.match(/Fonte: <a href="https:\/\/(www\.who\.int|bvsms\.saude\.gov\.br|www\.gov\.br)[^"]+"/g) || []).length;
  if (externalSources < 2) fail(`${slug} needs at least 2 cited sources, found ${externalSources}`);
}

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const relative = file.slice(root.length);
  for (const img of html.match(/<img\b[^>]*>/g) || []) {
    if (!/\salt(=|\s|>)/.test(img)) fail(`img without alt attribute: ${relative}`);
  }
  for (const anchor of html.match(/<a\b[^>]*target="_blank"[^>]*>/g) || []) {
    if (!/rel="[^"]*noopener/.test(anchor)) fail(`target=_blank without noopener: ${relative}`);
  }
  if (html.includes('<form')) fail(`unexpected <form> (site must not collect data): ${relative}`);
}

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  if (html.includes('data-first-visit-dialog') && !/<dialog[^>]*aria-labelledby=/.test(html)) {
    fail(`first-visit dialog without aria-labelledby: ${file.slice(root.length)}`);
  }
}

const headersFile = join(root, '_headers');
if (existsSync(headersFile)) {
  const headers = readFileSync(headersFile, 'utf8');
  for (const name of ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy']) {
    if (!headers.includes(name)) fail(`_headers missing ${name}`);
  }
}

const astroDir = join(root, '_astro');
if (existsSync(astroDir)) {
  for (const name of readdirSync(astroDir)) {
    if (name.endsWith('.js') && statSync(join(astroDir, name)).size > 200 * 1024) {
      fail(`JS bundle over 200 KB: _astro/${name}`);
    }
  }
}

const privacy = join(root, 'privacidade', 'index.html');
if (existsSync(privacy)) {
  const html = readFileSync(privacy, 'utf8');
  for (const phrase of ['Bases legais', 'localStorage', 'draligiana@draligianamaffini.com']) {
    if (!html.includes(phrase)) fail(`privacy page missing: ${phrase}`);
  }
}
for (const file of pages) {
  if (readFileSync(file, 'utf8').includes('<iframe')) fail(`map iframe must load on click, not in static HTML: ${file.slice(root.length)}`);
}

// PR 1a: facts and risk. All parse the built HTML, not the source.
const BOOKING_URL = `https://wa.me/5541995104424?text=${encodeURIComponent('Olá! Vim pelo site e gostaria de agendar uma consulta.')}`;
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const textOf = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
function* jsonLdNodes(value) {
  if (Array.isArray(value)) for (const v of value) yield* jsonLdNodes(v);
  else if (value && typeof value === 'object') {
    yield value;
    for (const v of Object.values(value)) yield* jsonLdNodes(v);
  }
}
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const relative = file.slice(root.length);
  for (const [, raw] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(raw); } catch { fail(`invalid JSON-LD: ${relative}`); continue; }
    for (const node of jsonLdNodes(data)) {
      const types = [node['@type']].flat();
      if (types.some((t) => t === 'AggregateRating' || t === 'Review') || 'aggregateRating' in node || 'review' in node) {
        fail(`JSON-LD must not carry AggregateRating or Review (D6): ${relative}`);
      }
    }
  }
  if (/item(prop|type)=["'][^"']*\b(review|aggregateRating)\b/i.test(html)) {
    fail(`microdata must not carry AggregateRating or Review (D6): ${relative}`);
  }
  for (const marker of ['R.M.L.', 'massa magra', 'Depoimento']) {
    if (html.includes(marker)) fail(`testimonial rendered (D5), found "${marker}": ${relative}`);
  }
  for (const [, body] of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) {
    if (body.includes('?text=') || body.includes('encodeURIComponent')) {
      fail(`inline script must not build WhatsApp text at runtime (D3): ${relative}`);
    }
  }
  if (/<html lang="pt-BR"/.test(html)) {
    const main = html.slice(html.indexOf('<main'));
    const hero = main.slice(0, main.indexOf('</section>'));
    const footer = html.slice(html.indexOf('<footer'));
    for (const [where, chunk] of [['hero', hero], ['footer', footer]]) {
      const el = chunk.match(new RegExp(`<p[^>]*data-credentials="${where}"[^>]*>([\\s\\S]*?)</p>`));
      const text = el ? textOf(el[1]) : '';
      for (const need of ['Médica', 'CRM/PR 17731', 'RQE 37637']) {
        if (!text.includes(need)) fail(`${where} credentials missing "${need}" (CFM 2.336 art. 4): ${relative}`);
      }
    }
  }
}
// D3: every wa.me occurrence (attribute, text or JSON-LD, any quoting) is exactly booking.url.
for (const file of [...pages, join(root, 'llms.txt')].filter((f) => existsSync(f))) {
  for (const [found] of decode(readFileSync(file, 'utf8')).matchAll(/[^\s"'<>`=(]*wa\.me[^\s"'<>`\\]*/g)) {
    if (found !== BOOKING_URL) fail(`wa.me must be exactly the D3 URL: ${file.slice(root.length)} ${found}`);
  }
}
const notFound = existsSync(join(root, '404.html')) ? readFileSync(join(root, '404.html'), 'utf8') : '';
if (/rel="canonical"|property="og:url"/.test(notFound)) fail('404 must not have canonical or og:url');
for (const name of existsSync(astroDir) ? readdirSync(astroDir) : []) {
  if (!name.endsWith('.js')) continue;
  const script = readFileSync(join(astroDir, name), 'utf8');
  if (script.includes('?text=') || script.includes('encodeURIComponent')) {
    fail(`script must not build WhatsApp text at runtime (D3): _astro/${name}`);
  }
}

// PR 2a: booking from any screen. Parses the built HTML and the layout script.
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const relative = file.slice(root.length);
  const header = html.match(/<header\b[^>]*data-site-header[^>]*>[\s\S]*?<\/header>/)?.[0] ?? '';
  const cta = header.match(/<a\b[^>]*data-header-cta[^>]*>([\s\S]*?)<\/a>/);
  if (!cta) { fail(`header "Agendar" link missing: ${relative}`); continue; }
  const tag = cta[0].slice(0, cta[0].indexOf('>') + 1);
  if (decode(attr(tag, 'href') ?? '') !== decode(BOOKING_URL)) fail(`header "Agendar" must link to booking.url: ${relative}`);
  if (/(^|\s)hidden(\s|$)/.test(attr(tag, 'class') ?? '')) fail(`header "Agendar" hidden at some width: ${relative}`);
  if (!/(^|\s)min-h-11(\s|$)/.test(attr(tag, 'class') ?? '')) fail(`header "Agendar" tap target below 44px: ${relative}`);
  if (!(attr(tag, 'aria-label') || textOf(cta[1]).trim())) fail(`header "Agendar" without accessible name: ${relative}`);
  if (html.includes('data-auto-open')) fail(`first-visit dialog must not auto-open (data-auto-open): ${relative}`);
  if (html.includes('first-visit-seen')) fail(`first-visit-seen is no longer stored; remove it from the page: ${relative}`);
}
for (const name of existsSync(astroDir) ? readdirSync(astroDir) : []) {
  const script = name.endsWith('.js') ? readFileSync(join(astroDir, name), 'utf8') : '';
  if (script.includes('data-auto-open') || script.includes('first-visit-seen')) fail(`auto-open call left in _astro/${name}`);
}

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const relative = file.slice(root.length);
  const isGuide = /data-first-visit-start/.test(html);
  const tag = html.match(/<aside\b[^>]*data-first-visit-banner[^>]*>/)?.[0];
  if (file === join(root, '404.html') || isGuide) {
    if (tag) fail(`first-visit banner must not render here: ${relative}`);
    continue;
  }
  if (!tag) { fail(`first-visit banner missing: ${relative}`); continue; }
  if (!/\shidden(\s|>|=)/.test(tag)) fail(`first-visit banner must ship hidden (no-JS, crawlers): ${relative}`);
  if (/<dialog\b[^>]*data-first-visit-banner/.test(html)) fail(`first-visit banner must not be a dialog: ${relative}`);
  const start = html.match(/<a\b[^>]*data-first-visit-banner-start[^>]*>/)?.[0] ?? '';
  if (!/href="[^"]*#primeira-consulta"/.test(start)) fail(`first-visit banner start must open the guide on home: ${relative}`);
}
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const start = html.match(/<a\b[^>]*data-first-visit-start[^>]*>/)?.[0];
  if (start && !/href="[^"]*#primeira-consulta"/.test(start)) fail(`first-visit page start button must open the guide: ${file.slice(root.length)}`);
}
if (!readFileSync(join(root, 'privacidade', 'index.html'), 'utf8').includes('sitelili-first-visit')) fail('privacy page must list the sitelili-first-visit flag');
for (const language of ['', 'en', 'de', 'it', 'fr', 'es']) {
  const html = existsSync(join(root, language, 'index.html')) ? readFileSync(join(root, language, 'index.html'), 'utf8') : '';
  const block = html.match(/<ol\b[^>]*data-booking-steps[^>]*>([\s\S]*?)<\/ol>/)?.[1] ?? '';
  const steps = block.match(/<li\b[\s\S]*?<\/li>/g) ?? [];
  const hrefs = [...block.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map((m) => decode(m[1]));
  if (steps.length !== 3) fail(`booking steps must have 3 steps, found ${steps.length}: ${language || 'pt-BR'}`);
  if (hrefs.at(-1) !== decode(BOOKING_URL) || !steps.at(-1)?.includes('href=')) {
    fail(`booking steps must end in booking.url: ${language || 'pt-BR'}`);
  }
}

// PR 1b-i: entity in the schema. Parses each page's JSON-LD graph from the dist.
const ABOUT_PAGES = ['sobre', 'en/about', 'de/ueber-uns', 'it/chi-siamo', 'fr/a-propos', 'es/acerca-de'].map((p) => `${p}/index.html`);
const MENOPAUSE_PAGES = ['menopausa', 'en/menopause', 'de/wechseljahre', 'it/menopausa', 'fr/menopause', 'es/menopausia'].map((p) => `${p}/index.html`);
const SITE_ORIGIN = 'https://www.draligianamaffini.com.br';
const typesOf = (node) => [node['@type']].flat();
let areaPages = 0;
let conditionPages = 0;
let profilePages = 0;
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const relative = file.slice(root.length);
  const nodes = [];
  for (const [, raw] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { nodes.push(...jsonLdNodes(JSON.parse(raw))); } catch { /* reported by the PR 1a parse */ }
  }
  const ofType = (type) => nodes.filter((node) => typesOf(node).includes(type));
  for (const type of ['Physician', 'Person', 'MedicalBusiness', 'WebSite', 'BreadcrumbList']) {
    if (!ofType(type).length) fail(`JSON-LD missing ${type}: ${relative}`);
  }
  const defined = new Set(nodes.filter((node) => node['@id'] && node['@type']).map((node) => node['@id']));
  for (const node of nodes) {
    const keys = Object.keys(node);
    if (keys.length === 1 && keys[0] === '@id' && !defined.has(node['@id'])) fail(`JSON-LD @id does not resolve in the page graph: ${node['@id']} ${relative}`);
    if ([node.sameAs ?? []].flat().some((url) => /doctoralia/i.test(String(url)))) fail(`Doctoralia must stay out of sameAs: ${relative}`);
  }
  if (ofType('Thing').length) fail(`JSON-LD Thing left, use MedicalCondition or MedicalEntity: ${relative}`);
  const person = ofType('Person')[0];
  for (const key of ['alumniOf', 'award', 'isAcceptingNewPatients']) {
    if (person && key in person) fail(`Person must not carry ${key} without data from the Dra.: ${relative}`);
  }
  const credentials = [person?.hasCredential ?? []].flat();
  for (const need of ['CRM/PR 17731', 'RQE 37637']) {
    if (!credentials.some((c) => c.name === need && c.recognizedBy?.name)) fail(`Person credential "${need}" with recognizedBy missing: ${relative}`);
  }
  const profile = ofType('ProfilePage');
  const isProfile = profile.length === 1 && profile[0].mainEntity?.['@id'] === person?.['@id'];
  if (isProfile) profilePages++;
  if (ABOUT_PAGES.includes(relative) !== isProfile) fail(`ProfilePage (mainEntity Person) must be on the about pages only: ${relative}`);
  const webpage = ofType('MedicalWebPage')[0];
  if (!webpage) continue;
  areaPages++;
  const items = ofType('BreadcrumbList')[0]?.itemListElement ?? [];
  const crumbs = items.map((item) => item.name);
  if (crumbs.length !== 3) fail(`area page BreadcrumbList must have 3 items, found ${crumbs.length}: ${relative}`);
  const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<template\b[\s\S]*?<\/template>/g, '');
  const crumbNav = clean.match(/<nav\b[^>]*data-breadcrumb[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? '';
  const visibleCrumbs = [...crumbNav.matchAll(/<(a|span)\b([^>]*data-crumb[^>]*)>([\s\S]*?)<\/\1>/g)];
  const visible = visibleCrumbs.map((m) => textOf(m[3]).trim());
  if (JSON.stringify(visible) !== JSON.stringify(crumbs)) fail(`visible breadcrumb ${JSON.stringify(visible)} must match BreadcrumbList: ${relative}`);
  visibleCrumbs.forEach((m, i) => {
    const href = decode(attr(` ${m[2]}`, 'href') ?? `/${relative.replace(/index\.html$/, '')}`);
    const shown = new URL(href, SITE_ORIGIN);
    const schema = new URL(String(items[i]?.item ?? ''), 'invalid:/');
    if (shown.origin !== SITE_ORIGIN || schema.origin !== SITE_ORIGIN || shown.href !== schema.href) {
      fail(`breadcrumb ${i + 1} href ${shown.href} must equal same-origin BreadcrumbList item ${items[i]?.item}: ${relative}`);
    }
  });
  const main = html.slice(html.indexOf('<main'));
  const hero = textOf(main.slice(0, main.indexOf('</section>')).replace(/<nav\b[^>]*data-breadcrumb[^>]*>[\s\S]*?<\/nav>/, '')).toLocaleLowerCase();
  const topics = [webpage.about].flat().filter((node) => node && node['@type']);
  const want = MENOPAUSE_PAGES.includes(relative) ? 'MedicalCondition' : 'MedicalEntity';
  if (topics.length !== 1 || typesOf(topics[0]).join() !== want) fail(`area page about must be one ${want} (MedicalCondition only on real conditions): ${relative}`);
  if (topics.length && !hero.includes(String(topics[0].name).toLocaleLowerCase())) fail(`area page about name "${topics[0]?.name}" must appear in the H1 or lead area: ${relative}`);
  if (typesOf(topics[0] ?? {}).includes('MedicalCondition')) conditionPages++;
  if (want === 'MedicalCondition' && String(topics[0]?.name ?? '').trim().split(/\s+/).length > 2) {
    fail(`MedicalCondition name "${topics[0]?.name}" must be the condition (2 words or fewer), not a service title: ${relative}`);
  }
}
if (conditionPages !== MENOPAUSE_PAGES.length) fail(`expected ${MENOPAUSE_PAGES.length} MedicalCondition pages (Menopausa), found ${conditionPages}`);
if (areaPages !== 42) fail(`expected 42 area pages (7 areas x 6 locales) with MedicalWebPage, found ${areaPages}`);
if (profilePages !== ABOUT_PAGES.length) fail(`expected ${ABOUT_PAGES.length} ProfilePage pages, found ${profilePages}`);
// PR 1b-ii: indexing (D4, D9). Parses dist/llms.txt, the sitemap XML and the built meta descriptions.
for (const name of existsSync(root) ? readdirSync(root) : []) {
  if (!name.startsWith('sitemap-') || name === 'sitemap-index.xml' || !name.endsWith('.xml')) continue;
  for (const [entry] of readFileSync(join(root, name), 'utf8').matchAll(/<url>[\s\S]*?<\/url>/g)) {
    const lastmod = entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (!lastmod || Number.isNaN(Date.parse(lastmod))) fail(`sitemap URL without lastmod (D9): ${entry.match(/<loc>([^<]+)/)?.[1]}`);
  }
}
const llmsText = existsSync(join(root, 'llms.txt')) ? readFileSync(join(root, 'llms.txt'), 'utf8') : '';
for (const need of [
  'Clínica Dra. Ligiana Maffini', 'Ligiana Maffini Romanus', 'CRM/PR 17731', 'RQE 37637', '(41) 99510-4424',
  'Rua Zeila Moura dos Santos, 101, sala 503, Cristo Rei, Curitiba - PR, 80050-605', BOOKING_URL,
  'Medicina do Estilo de Vida (abordagem)', 'não segunda especialidade no CRM', 'não ginecologia como especialidade CRM',
  ...['/', '/sobre/', '/especialidades/', '/abordagem/', '/contato/', '/primeira-consulta/'].map((p) => `${origin}${p}`),
  ...expectedSitemap.filter((url) => !/\/(en|de|it)\//.test(url)),
]) {
  if (!llmsText.includes(need)) fail(`llms.txt missing: ${need}`);
}
if (llmsText.includes('Termos relacionados')) fail('llms.txt must not carry "Termos relacionados"');
for (const slug of ['', 'menopausa', 'abordagem', 'pilares']) {
  const html = existsSync(join(root, slug, 'index.html')) ? readFileSync(join(root, slug, 'index.html'), 'utf8') : '';
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const length = [...description].length;
  if (!length || length >= 120) fail(`meta description must be under 120 characters (${length}): /${slug}${slug ? '/' : ''}`);
}

// PR 2a: Abordagem and Primeira consulta left the header menu; the footer must link both on every page of a locale.
const localeLinks = {
  '': ['/abordagem/', '/primeira-consulta/'], en: ['/en/approach/', '/en/first-visit/'], de: ['/de/ansatz/', '/de/erster-termin/'],
  it: ['/it/approccio/', '/it/prima-visita/'], fr: ['/fr/approche/', '/fr/premiere-consultation/'], es: ['/es/enfoque/', '/es/primera-consulta/'],
};
for (const file of pages) {
  const relative = file.slice(root.length);
  const footer = readFileSync(file, 'utf8').match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? '';
  for (const href of localeLinks[relative.match(/^(en|de|it|fr|es)\//)?.[1] ?? '']) {
    if (!footer.includes(`href="${href}"`)) fail(`footer must link ${href} (orphan risk): ${relative}`);
  }
}

// PR D10: cookieless analytics. Parses dist/_headers and the built privacy pages.
// Exact CSP: main's directives plus the beacon host in script-src only; automatic injection posts to same-origin /cdn-cgi/rum.
const INSIGHTS_HOST = 'https://static.cloudflareinsights.com';
const EXPECTED_CSP = {
  'default-src': "'self'", 'img-src': "'self' data: blob: https:", 'script-src': `'self' ${INSIGHTS_HOST}`,
  'style-src': "'self' 'unsafe-inline'", 'font-src': "'self'", 'frame-src': 'https://maps.google.com https://www.google.com',
  'connect-src': "'self'", 'base-uri': "'self'", 'form-action': "'self' https://wa.me mailto:",
};
const headersText = existsSync(headersFile) ? readFileSync(headersFile, 'utf8') : '';
const cspLines = headersText.split('\n').filter((line) => /^\s*Content-Security-Policy:/.test(line));
if (cspLines.length !== 1) fail(`_headers must carry exactly one CSP, found ${cspLines.length}`);
const cspEntries = (cspLines[0] ?? '').replace(/^\s*Content-Security-Policy:/, '').split(';').map((d) => d.trim()).filter(Boolean)
  .map((d) => [d.split(/\s+/)[0], d.replace(/^\S+\s*/, '')]);
const csp = Object.fromEntries(cspEntries);
if (Object.keys(csp).length !== cspEntries.length) fail('CSP repeats a directive');
for (const name of new Set([...Object.keys(EXPECTED_CSP), ...Object.keys(csp)])) {
  if (!Object.hasOwn(EXPECTED_CSP, name) || csp[name] !== EXPECTED_CSP[name]) {
    fail(`CSP ${name} must be exactly "${EXPECTED_CSP[name] ?? '(absent)'}", found "${csp[name] ?? '(absent)'}"`);
  }
}
const cspAllowsInsights = (csp['script-src'] ?? '').split(/\s+/).includes(INSIGHTS_HOST);
if (headersText.replace(cspLines[0] ?? '', '').includes('cloudflareinsights')) fail('cloudflareinsights in _headers outside the CSP');
const PRIVACY_PAGES = ['privacidade', 'en/privacy', 'de/datenschutz', 'it/privacy', 'fr/confidentialite', 'es/privacidad'];
const NO_ANALYTICS = ['nem usa analytics', 'or analytics are used', 'oder Analysewerkzeuge', 'o analytics di terzi', 'ni outil d’analyse',
  'ni herramientas de análisis', 'sem analytics', 'no analytics', 'keine Analyse', 'senza analytics', 'sans analytics', 'sin analytics'];
const PRIVACY_ANALYTICS = {
  privacidade: ['legítimo interesse em medir, de forma agregada, a audiência e o desempenho do site', 'sem cookies nem localStorage'],
  'en/privacy': ['legitimate interest in measuring audience and site performance in aggregate', 'without cookies or localStorage'],
  'de/datenschutz': ['berechtigten Interesse, Reichweite und Leistung der Website in aggregierter Form zu messen', 'ohne Cookies oder localStorage'],
  'it/privacy': ['legittimo interesse a misurare in forma aggregata il pubblico e le prestazioni del sito', 'senza cookie né localStorage'],
  'fr/confidentialite': ['intérêt légitime à mesurer de manière agrégée l’audience et les performances du site', 'sans cookies ni localStorage'],
  'es/privacidad': ['interés legítimo en medir de forma agregada la audiencia y el rendimiento del sitio', 'sin cookies ni localStorage'],
};
const privacyTexts = PRIVACY_PAGES.map((path) => {
  const file = join(root, path, 'index.html');
  if (!existsSync(file)) { fail(`privacy page missing: ${path}/`); return ''; }
  const text = textOf(readFileSync(file, 'utf8'));
  for (const phrase of NO_ANALYTICS) if (text.includes(phrase)) fail(`privacy page still says there is no analytics ("${phrase}"): ${path}/`);
  const [basis, cookieless] = PRIVACY_ANALYTICS[path];
  if (!text.includes(basis)) fail(`privacy page missing the analytics legal basis (art. 7, IX): ${path}/`);
  if (!text.includes(cookieless)) fail(`privacy page missing the cookieless analytics wording: ${path}/`);
  if (/fingerprint|empreinte|identificação do aparelho/i.test(text)) fail(`privacy page overclaims on fingerprinting: ${path}/`);
  return text;
});
const policyNamesAnalytics = privacyTexts.every((text) => text.includes('Cloudflare Web Analytics'));
if (cspAllowsInsights && !policyNamesAnalytics) fail('CSP allows Cloudflare Web Analytics but a privacy page does not name it');
for (const file of pages) {
  if (/cloudflareinsights|beacon\.min\.js|data-cf-beacon/.test(readFileSync(file, 'utf8')) && !policyNamesAnalytics) {
    fail(`analytics beacon without every privacy page naming Cloudflare Web Analytics: ${file.slice(root.length)}`);
  }
}


// Turbo budget (spec PR 2b): any breach fails the check.
const sizeOf = (dir, ext) => (existsSync(dir) ? readdirSync(dir) : [])
  .filter((n) => n.endsWith(ext)).reduce((sum, n) => sum + statSync(join(dir, n)).size, 0);
const cssBytes = sizeOf(astroDir, '.css');
if (cssBytes > 52000) fail(`budget: CSS total ${cssBytes} B > 52000 B`);
const fontDir = join(root, 'fonts');
const fontFiles = (existsSync(fontDir) ? readdirSync(fontDir) : []).filter((n) => n.endsWith('.woff2'));
const fontBytes = sizeOf(fontDir, '.woff2');
if (fontFiles.length > 3) fail(`budget: ${fontFiles.length} font files > 3`);
if (fontBytes > 60000) fail(`budget: fonts total ${fontBytes} B > 60000 B`);
// Home, about and approach carry a priority photo in each of the 6 locales; fewer means a hero lost it.
const EXPECTED_PRIORITY_PAGES = 18;
const avifPriorityPages = new Set();
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const relative = file.slice(root.length);
  if (Buffer.byteLength(html) > 70000) fail(`budget: HTML ${Buffer.byteLength(html)} B > 70000 B: ${relative}`);
  const fontPreloads = (html.match(/<link\b[^>]*as="font"/g) || []).length;
  if (fontPreloads > 2) fail(`budget: ${fontPreloads} font preloads > 2: ${relative}`);
  const priority = (html.match(/<img\b[^>]*fetchpriority="high"/g) || []).length;
  if (priority > 1) fail(`budget: ${priority} priority images > 1: ${relative}`);
  if (!priority) continue;
  // The priority photo must ship an AVIF source whose 768w (mobile) file stays <= 40 kB.
  const picture = (html.match(/<picture\b[^>]*>[\s\S]*?<\/picture>/g) || []).find((p) => /fetchpriority="high"/.test(p));
  const avif = picture?.match(/<source\b[^>]*srcset="([^"]+)"[^>]*type="image\/avif"/)?.[1];
  const mobile = avif?.split(',').map((c) => c.trim().split(/\s+/)).find(([, w]) => w === '768w')?.[0];
  if (!mobile) { fail(`budget: priority image without a 768w AVIF source: ${relative}`); continue; }
  const lcpBytes = existsSync(join(root, mobile)) ? statSync(join(root, mobile)).size : Infinity;
  if (lcpBytes > 40000) fail(`budget: priority AVIF 768w ${lcpBytes} B > 40000 B: ${relative} (${mobile})`);
  avifPriorityPages.add(relative);
}
for (const relative of ['index.html', 'sobre/index.html']) {
  if (!avifPriorityPages.has(relative)) fail(`budget: ${relative} needs exactly 1 priority image with a 768w AVIF source`);
}
if (avifPriorityPages.size !== EXPECTED_PRIORITY_PAGES) {
  fail(`budget: ${avifPriorityPages.size} pages with an AVIF priority image, expected ${EXPECTED_PRIORITY_PAGES}`);
}

// CSP (public/_headers) is script-src 'self': any inline executable script is blocked in production.
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const where = file.slice(root.length);
  if (/<[a-z][^>]*\son[a-z]+\s*=/i.test(html)) fail(`inline event handler (on*=) blocked by CSP: ${where}`);
  if (/(?:href|src)\s*=\s*["']?\s*javascript:/i.test(html)) fail(`javascript: URL blocked by CSP: ${where}`);
  for (const [, attrs] of html.matchAll(/<script\b([^>]*)>/gi)) {
    const src = attrs.match(/(?:^|\s)src\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (src) {
      const url = src[1] ?? src[2] ?? src[3] ?? '';
      const sameOrigin = url.startsWith('/') && !url.startsWith('//');
      if (!sameOrigin && !url.startsWith(`${INSIGHTS_HOST}/`)) fail(`third-party <script src="${url}"> not in CSP script-src: ${where}`);
      continue;
    }
    const type = attrs.match(/(?:^|\s)type\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const value = (type?.[1] ?? type?.[2] ?? type?.[3] ?? '').trim().toLowerCase();
    if (value !== 'application/ld+json') {
      fail(`inline executable <script${attrs}> blocked by CSP: ${where}`);
    }
  }
}

if (failures.length) {
  console.error('verify-dist FAILED:');
  for (const f of failures) console.error(' -', f);
  process.exit(1);
}

console.log(`verify-dist OK (${pages.length} html files checked)`);

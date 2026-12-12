#!/usr/bin/env node
// Live SEO smoke check: run it against production or a Workers preview before and after a deploy.
// Usage: node scripts/seo-smoke.mjs [baseUrl] [--save file.json]
// Fails (exit 1) on page problems; AI-bot access is reported as WARN because a spoofed user agent
// cannot prove what Cloudflare does for the real, verified crawler.

const args = process.argv.slice(2);
const saveIdx = args.indexOf('--save');
const savePath = saveIdx >= 0 ? args[saveIdx + 1] : null;
const base = (args.find((a, i) => !a.startsWith('--') && (saveIdx < 0 || i !== saveIdx + 1)) ??'https://www.draligianamaffini.com.br').replace(/\/$/, '');

// D8: search and assistant bots must get 200; training crawlers are blocked on purpose.
const SEARCH_BOTS = ['Googlebot', 'bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'PerplexityBot', 'Perplexity-User', 'Applebot'];
const TRAINING_BOTS = ['GPTBot', 'ClaudeBot'];
const BROWSER_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

const failures = [];
const warnings = [];
const snapshot = { base, checkedAt: new Date().toISOString(), pages: {}, bots: {} };

const get = async (path, ua = BROWSER_UA) => {
  const url = path.startsWith('http') ? path : `${base}${path}`;
  const res = await fetch(url, { headers: { 'user-agent': ua }, redirect: 'manual' });
  return { url, status: res.status, location: res.headers.get('location'), body: res.status === 200 ? await res.text() : '' };
};
const attr = (html, re) => html.match(re)?.[1] ?? null;

// robots.txt must allow crawling and point at the sitemap.
const robots = await get('/robots.txt');
if (robots.status !== 200) failures.push(`robots.txt: HTTP ${robots.status}`);
else {
  if (/^Disallow:\s*\/\s*$/m.test(robots.body)) failures.push('robots.txt: has "Disallow: /"');
  if (!/^Sitemap:\s*https:\/\//m.test(robots.body)) failures.push('robots.txt: no Sitemap line');
}

// Collect every URL from the sitemap index and its child sitemaps.
const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const index = await get('/sitemap-index.xml');
const pageUrls = [];
if (index.status !== 200) failures.push(`sitemap-index.xml: HTTP ${index.status}`);
for (const child of locs(index.body)) {
  const sm = await get(child.replace(/^https:\/\/[^/]+/, base));
  if (sm.status !== 200) failures.push(`${child}: HTTP ${sm.status}`);
  pageUrls.push(...locs(sm.body));
}
if (pageUrls.length === 0) failures.push('sitemap: no page URLs');

// Every sitemap URL: 200, indexable, self-canonical (on the production host).
for (const loc of pageUrls) {
  const path = loc.replace(/^https:\/\/[^/]+/, '');
  const page = await get(path);
  const robotsMeta = attr(page.body, /<meta name="robots" content="([^"]+)"/);
  const canonical = attr(page.body, /<link rel="canonical" href="([^"]+)"/);
  snapshot.pages[path] = { status: page.status, robots: robotsMeta, canonical, title: attr(page.body, /<title>([^<]*)<\/title>/) };
  if (page.status !== 200) { failures.push(`${path}: HTTP ${page.status}${page.location ? ` -> ${page.location}` : ''}`); continue; }
  if (robotsMeta && /noindex/i.test(robotsMeta)) failures.push(`${path}: in sitemap but robots="${robotsMeta}"`);
  if (canonical !== loc) failures.push(`${path}: canonical ${canonical} != sitemap ${loc}`);
  if (!/application\/ld\+json/.test(page.body)) failures.push(`${path}: no JSON-LD`);
}

// llms.txt answers with the facts an assistant should quote.
const llms = await get('/llms.txt');
if (llms.status !== 200) failures.push(`llms.txt: HTTP ${llms.status}`);
else if (!/CRM\/PR 17731/.test(llms.body) || !/RQE 37637/.test(llms.body)) failures.push('llms.txt: missing CRM or RQE');

// A missing page must be a real 404, not a soft 200.
const missing = await get('/esta-pagina-nao-existe-seo-smoke/');
if (missing.status !== 404) failures.push(`unknown path: HTTP ${missing.status} (want 404)`);

// AI bots on the home page (informational).
for (const bot of [...SEARCH_BOTS, ...TRAINING_BOTS]) {
  const { status } = await get('/', `Mozilla/5.0 (compatible; ${bot}/1.0)`);
  snapshot.bots[bot] = status;
  const wantOpen = SEARCH_BOTS.includes(bot);
  if (wantOpen && status !== 200) warnings.push(`${bot}: HTTP ${status} (D8 wants 200)`);
  if (!wantOpen && status === 200) warnings.push(`${bot}: HTTP 200 (D8 blocks training crawlers)`);
}

if (savePath) {
  const { writeFile } = await import('node:fs/promises');
  await writeFile(savePath, `${JSON.stringify(snapshot, null, 2)}\n`);
}
console.log(`seo-smoke ${base}: ${pageUrls.length} sitemap URLs, ${failures.length} failures, ${warnings.length} warnings`);
for (const w of warnings) console.log(`WARN ${w}`);
for (const f of failures) console.log(`FAIL ${f}`);
process.exit(failures.length ? 1 : 0);

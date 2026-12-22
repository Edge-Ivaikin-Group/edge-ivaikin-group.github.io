import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function walkHtml(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'tests' || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walkHtml(full));
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function ldNodes(html) {
  const nodes = [];
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    const parsed = JSON.parse(m[1]);
    if (Array.isArray(parsed['@graph'])) nodes.push(...parsed['@graph']);
    else nodes.push(parsed);
  }
  return nodes;
}

test('all JSON-LD blocks across the site parse cleanly', async () => {
  for (const file of await walkHtml(root)) {
    const html = await readFile(file, 'utf8');
    ldNodes(html);
  }
});

function nodeTypes(nodes) {
  return new Set(nodes.flatMap((n) => (Array.isArray(n['@type']) ? n['@type'] : [n['@type']])));
}

test('all four homepages expose Organization, ProfessionalService, WebSite, Service and FAQPage matching visible FAQ', async () => {
  for (const file of ['index.html', 'ru/index.html', 'zh/index.html', 'ar/index.html']) {
    const html = await readFile(path.join(root, file), 'utf8');
    const nodes = ldNodes(html);
    const types = nodeTypes(nodes);
    for (const req of ['Organization', 'ProfessionalService', 'WebSite', 'Service', 'FAQPage']) {
      assert.ok(types.has(req), `${file} missing ${req} JSON-LD`);
    }
    const faq = nodes.find((n) => n['@type'] === 'FAQPage');
    const visibleQs = [...html.matchAll(/<summary>([^<]+)<\/summary>/gi)].map((m) => m[1].trim());
    assert.ok(visibleQs.length >= 5, `${file} exposes expanded buyer FAQ`);
    assert.deepEqual(faq.mainEntity.map((q) => q.name), visibleQs, `${file} FAQPage matches visible FAQ`);
  }
});

test('company page has an H1 and Organization/AboutPage JSON-LD; cases pages have CollectionPage and concise EN/RU descriptions', async () => {
  const company = await readFile(path.join(root, 'company/index.html'), 'utf8');
  assert.match(company, /<h1\b[^>]*>Сведения о компании<\/h1>/);
  const companyTypes = nodeTypes(ldNodes(company));
  assert.ok(companyTypes.has('Organization') && companyTypes.has('ProfessionalService') && companyTypes.has('AboutPage'));

  for (const file of ['cases/index.html', 'ru/cases/index.html', 'zh/cases/index.html', 'ar/cases/index.html']) {
    const html = await readFile(path.join(root, file), 'utf8');
    const types = new Set(ldNodes(html).map((n) => n['@type']));
    assert.ok(types.has('CollectionPage'), `${file} has CollectionPage JSON-LD`);
    assert.match(html, /property="og:image"/, `${file} has og:image`);
  }
  for (const file of ['cases/index.html', 'ru/cases/index.html']) {
    const html = await readFile(path.join(root, file), 'utf8');
    const desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? '';
    assert.ok(desc.length > 80 && desc.length <= 160, `${file} meta description length ${desc.length} is concise`);
  }
});

test('robots.txt explicitly allows AI search bots, blocks utility templates, and llms.txt local URLs exist', async () => {
  const robots = await readFile(path.join(root, 'robots.txt'), 'utf8');
  for (const bot of ['OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot']) {
    assert.ok(robots.includes(`User-agent: ${bot}`), `robots.txt lists ${bot}`);
  }
  assert.ok(robots.includes('Disallow: /assets/og/template.html'));
  assert.ok(robots.includes('Sitemap: https://edgeivaikin.com/sitemap.xml'));

  const tpl = await readFile(path.join(root, 'assets/og/template.html'), 'utf8');
  assert.match(tpl, /name="robots" content="noindex,nofollow"/);

  const llms = await readFile(path.join(root, 'llms.txt'), 'utf8');
  for (const url of ['https://edgeivaikin.com/press/', 'https://edgeivaikin.com/ru/session/', 'https://edgeivaikin.com/edge/']) {
    assert.ok(llms.includes(url), `llms.txt includes ${url}`);
  }
  for (const [, p] of llms.matchAll(/https:\/\/edgeivaikin\.com(\/[^\s)]*)/g)) {
    let target = path.join(root, p);
    if ((await stat(target)).isDirectory()) target = path.join(target, 'index.html');
    assert.ok((await stat(target)).isFile(), `llms.txt target exists: ${p}`);
  }
});

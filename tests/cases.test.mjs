import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const locales = ['', 'ru/', 'zh/', 'ar/'];
const read = (file) => readFile(new URL(file, root), 'utf8');

test('case pages are discoverable and present the same cases in every language', async () => {
  const sitemap = await read('sitemap.xml');
  const caseIds = (html) => [...html.matchAll(/<article id="([\w-]+)"/g)].map((match) => match[1]);
  const reference = caseIds(await read('cases/index.html'));
  assert.ok(reference.length > 3, 'the page goes beyond the three homepage examples');
  for (const locale of locales) {
    const path = `/${locale}cases/`;
    const page = await read(`${locale}cases/index.html`);
    const home = await read(`${locale}index.html`);
    assert.ok(home.includes(`href="${path}"`));
    assert.ok(home.includes('id="proof"'), 'existing proof links still work');
    assert.ok(sitemap.includes(`<loc>https://edgeivaikin.com${path}</loc>`));
    assert.ok(page.includes(`rel="canonical" href="https://edgeivaikin.com${path}"`));
    assert.deepEqual(caseIds(page), reference);
    for (const alternate of locales) {
      assert.match(page, new RegExp(`rel="alternate" hreflang="[^"]+" href="https://edgeivaikin\\.com/${alternate}cases/"`));
    }
  }
  assert.match(await read('ar/cases/index.html'), /<html lang="ar" dir="rtl">/);
});

test('each locale identifies the shared portfolio and includes the Techno Media archive', async () => {
  for (const locale of locales) {
    const page = await read(`${locale}cases/index.html`);
    assert.match(page, /<h1 id="portfolio-title">/);
    assert.ok(page.includes('href="#techno-media"'));
    assert.ok(page.includes('id="techno-media"'));
    assert.ok(page.includes('id="habcluster"'));
    assert.ok(page.includes('id="repair-crsa"'));
    assert.ok(page.includes('id="oil-internships"'));
    const internship = page.match(/<article id="oil-internships"[\s\S]*?<\/article>/)?.[0];
    assert.ok(internship?.includes('2014'));
    assert.ok(internship?.includes('src="/assets/cases/techno-media-internship-certificate-2014.webp"'));
    assert.ok(internship?.includes('src="/assets/cases/techno-media-refinery-equipment-certificate-2014.webp"'));

    assert.ok(page.includes('id="inventory-service-design"'));
    assert.ok(page.includes('id="tm-business-analytics"'));
    for (const id of ['hotel-booking', 'freight-intake-design', 'broker-operations-platforms', 'white-label-agent-crm']) {
      assert.ok(page.includes(`id="${id}"`));
    }
    const furniture = page.match(/<article id="furniture-mobile-store"[\s\S]*?<\/article>/)?.[0];
    assert.match(furniture ?? '', /Android[\s\S]*APK/);
    const cards = [...page.matchAll(/<article id="[^"]+" class="case-card">([\s\S]*?)<\/article>/g)];
    assert.equal(cards.length, 146);
    for (const [, card] of cards) {
      assert.match(card, /class="case-credit">[^<]+<\/p>/);
      assert.ok((card.match(/<dt>/g) ?? []).length >= 1);
    }
  }
});

test('the regulatory portal case preserves both legacy anchors and exposes both indexed editions', async () => {
  const domain = 'https://edgeivaikin.com';
  const enPath = '/cases/regulatory-portal/';
  const ruPath = '/ru/cases/regulatory-portal/';
  const sitemap = await read('sitemap.xml');
  const llms = await read('llms.txt');
  const titles = [];
  for (const [lang, path, portfolio] of [['en', enPath, '/cases/'], ['ru', ruPath, '/ru/cases/']]) {
    const index = await read(`${portfolio.slice(1)}index.html`);
    const card = index.match(/<article id="regulatory-portal"[\s\S]*?<\/article>/)?.[0];
    assert.ok(card?.includes(`href="${path}"`), 'legacy anchor leads to its localized story');
    const page = await read(`${path.slice(1)}index.html`);
    assert.ok(page.includes(`<html lang="${lang}"`));
    titles.push(page.match(/<title>(.+)<\/title>/)?.[1]);
    assert.ok(page.includes(`rel="canonical" href="${domain}${path}"`));
    for (const [alternate, target] of [['en', enPath], ['ru', ruPath], ['x-default', enPath]]) {
      assert.ok(page.includes(`hreflang="${alternate}" href="${domain}${target}"`));
    }
    assert.ok(page.includes(`href="${portfolio}#regulatory-portal"`));
    assert.ok(sitemap.includes(`<loc>${domain}${path}</loc>`));
    assert.ok(llms.includes(`(${domain}${path})`));
    const article = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
    assert.equal(article['@type'], 'Article');
    assert.equal(article.inLanguage, lang);
    assert.equal(article.mainEntityOfPage, domain + path);
    const imagePath = new URL(article.image).pathname;
    assert.ok((await readFile(new URL(imagePath.slice(1), root))).length < 150_000);
    assert.match(page, /<figcaption>[^<]+<\/figcaption>/);
  }
  assert.ok(titles.every(Boolean));
  assert.notEqual(...titles);
});

test('cases pages expose filter script, enriched CollectionPage/ItemList/BreadcrumbList JSON-LD, and conversion CTAs in all 4 locales', async () => {
  const filterSrc = await read('assets/cases-filter.js');
  const ctx = { window: {} };
  runInNewContext(filterSrc, ctx);
  const api = ctx.window.__edgeCasesFilter;
  assert.ok(api, 'cases-filter exports test hook');
  assert.equal(api.normalizeFilter('medical'), 'medical');
  assert.equal(api.normalizeFilter('clinic'), 'medical');
  assert.equal(api.normalizeFilter('ai'), 'crm-ai');
  assert.equal(api.normalizeFilter('top'), 'featured');
  assert.equal(api.normalizeFilter('unknown-xyz'), 'all');

  const enHtml = await read('cases/index.html');
  const allIds = new Set([...enHtml.matchAll(/<article id="([\w-]+)"/g)].map((m) => m[1]));
  for (const fid of Object.keys(api.FEATURED_IDS)) {
    assert.ok(allIds.has(fid), `featured case id exists in HTML: ${fid}`);
  }
  for (const did of Object.keys(api.DOMAIN_BY_ID)) {
    assert.ok(allIds.has(did), `domain override id exists in HTML: ${did}`);
  }

  for (const locale of locales) {
    const html = await read(`${locale}cases/index.html`);
    assert.ok(html.includes('<script src="/assets/goals.js" defer></script>'), `${locale} loads goals.js`);
    assert.match(html, /<script src="\/assets\/cases-filter\.js(?:\?v=\d+)?" defer><\/script>/, `${locale} loads cases-filter.js`);
    assert.ok(html.includes('https://t.me/TimothyIvaikin'), `${locale} bottom CTA has Telegram`);
    assert.ok(html.includes('https://calendar.app.google/4aFN841D87V6or7q9'), `${locale} bottom CTA has Calendar`);
    assert.ok(html.includes('mailto:hello@edgeivaikin.com'), `${locale} bottom CTA has corporate email`);
    assert.ok(!/995\D*657\D*37\D*30/.test(html), `${locale} cases must not expose personal mobile phone`);

    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
    assert.ok(Array.isArray(ld['@graph']), `${locale} uses @graph JSON-LD`);
    const types = new Set(ld['@graph'].map((n) => n['@type']));
    assert.ok(types.has('CollectionPage') && types.has('BreadcrumbList') && types.has('ItemList'), `${locale} JSON-LD has CollectionPage, BreadcrumbList, ItemList`);
    const itemList = ld['@graph'].find((n) => n['@type'] === 'ItemList');
    assert.equal(itemList.numberOfItems, 146, `${locale} ItemList reports all 146 cases`);
    assert.ok(itemList.itemListElement.length >= 10, `${locale} ItemList highlights flagship cases`);

    // No-JS & SEO safety invariants: all 146 cards & sections visible in raw HTML, clean canonical, no noindex
    assert.ok(!html.includes('case-hidden'), `${locale} raw HTML has no pre-hidden cards for no-JS/SEO`);
    assert.ok(!html.includes('section-hidden'), `${locale} raw HTML has no pre-hidden sections for no-JS/SEO`);
    assert.ok(!/content="[^"]*noindex/i.test(html), `${locale} cases page remains indexable`);
    assert.ok(!/rel="canonical"[^>]*\?/.test(html), `${locale} canonical never includes query parameters`);
    for (const secId of ['engineering', 'client-work', 'edge-products', 'techno-media']) {
      assert.ok(html.includes(`href="#${secId}"`) && html.includes(`id="${secId}"`), `${locale} no-JS anchor #${secId} works`);
    }
  }

  // Layout stability guard: active chip must not change font-weight, and scroll anchoring / gutter must be stabilized
  const css = await read('assets/cases.css');
  assert.ok(css.includes('scrollbar-gutter: stable'), 'cases.css stabilizes scrollbar gutter');
  assert.ok(css.includes('overflow-anchor: none'), 'cases.css disables scroll anchoring jumps');
  assert.ok(css.includes('.cases-meta-btn.is-inactive-control'), 'cases.css reserves meta button layout space');
  assert.doesNotMatch(css, /\.case-chip\.is-active\s*\{[^}]*font-weight:\s*700/, 'active chip keeps constant font-weight to prevent horizontal jitter');
});

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const locales = ['index.html', 'ru/index.html', 'zh/index.html', 'ar/index.html'];
const campaign = 'utm_campaign=edgefocus-cross-202612';

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
    .map(([, key, double, single]) => [key, (double ?? single).replaceAll('&amp;', '&')]));
}

for (const file of locales) {
  const html = await readFile(path.join(root, file), 'utf8');

  test(`${file}: own-product block links to EdgeFocus in the right language`, () => {
    const section = html.match(/<section id="product" class="section">([\s\S]*?)<\/section>/);
    assert.ok(section, 'the product block exists');
    const links = [...section[1].matchAll(/<a\b[^>]*>/g)].map(([tag]) => attributes(tag));
    assert.equal(links.length, 1, 'exactly one product link');
    const url = new URL(links[0].href);
    assert.equal(url.hostname, 'landing.edgefocus.ru', 'links to the product marketing site');
    const expectedPath = file === 'index.html' ? '/' : `/${file.split('/')[0]}/`;
    assert.equal(url.pathname, expectedPath, 'links to the matching language version');
    assert.equal(url.searchParams.get('utm_source'), 'edgeivaikin');
    assert.equal(url.searchParams.get('utm_campaign'), 'edgefocus-cross-202612');
    assert.ok(section[1].replace(/<[^>]*>/g, '').trim().length > 80, 'block has readable copy');
  });
}

test('the product block carries a tracked goal and stays out of the hero', async () => {
  const goals = await readFile(path.join(root, 'assets/goals.js'), 'utf8');
  assert.match(goals, /edgefocus\\\\?\.\(\?:io\|ru\)/, 'edgefocus hosts map to a goal');
  assert.match(goals, /return "cta_product"/);
  const docs = await readFile(path.join(root, 'docs/analytics-goals.md'), 'utf8');
  assert.match(docs, /cta_product/);
  for (const file of locales) {
    const html = await readFile(path.join(root, file), 'utf8');
    const hero = html.match(/<section class="hero">([\s\S]*?)<\/section>/);
    assert.ok(!hero[1].includes('utm_campaign=edgefocus-cross-202612'), `${file}: hero copy untouched`);
    assert.ok(html.includes(campaign), `${file}: campaign tag present`);
  }
});

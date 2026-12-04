import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';
import { CHEMICALS } from '../src/engine.js';
import { QUICK_ENTRY_FIELDS } from '../src/quick-entry.js';

const root = new URL('../', import.meta.url);
const dirs = ['src/', 'scripts/', 'docs/'];
const files = ['index.html', 'styles.css', 'package.json', 'README.md'];
for (const dir of dirs) {
  for (const name of await readdir(new URL(dir, root))) {
    if (/\.(?:css|html|m?js|json|md)$/.test(name)) files.push(dir + name);
  }
}
const text = await Promise.all(
  files.map(async name => [name, await readFile(new URL(name, root), 'utf8')]));

test('shipped text omits typographic dash punctuation', () => {
  const forbidden = [0x2013, 0x2014].map(code => String.fromCodePoint(code));
  for (const [name, value] of text) {
    assert.equal(forbidden.some(dash => value.includes(dash)), false, name);
  }
});

test('shipped text has no generation-tool marketing', () => {
  for (const [name, value] of text) {
    assert.doesNotMatch(value, /\b(?:ai|openai|anthropic|chatgpt|gpt|claude)\b/i, name);
  }
});

test('styles do not force animated scrolling', () => {
  assert.doesNotMatch(
    text.find(([name]) => name === 'styles.css')[1],
    /scroll-behavior\s*:\s*smooth/i);
});

test('the page leads with scenario picks and lab links, not a raw CSV box', () => {
  const page = text.find(([name]) => name === 'index.html')[1];
  const smoke = text.find(([name]) => name === 'scripts/browser-smoke.mjs')[1];
  const picks = page.indexOf('id="preset-strip"');
  const jumps = page.indexOf('class="lab-jumps"');
  const csv = page.indexOf('id="csv-input"');
  assert.ok(picks > 0 && jumps > picks && csv > jumps, 'scenario picks and lab links must come before the CSV editor');
  assert.match(page, /class="lab-jumps"[\s\S]*?href="#sdg6"[\s\S]*?href="#lab"/);
  const opened = page.lastIndexOf('<details', csv);
  const closed = page.indexOf('</details>', csv);
  assert.ok(opened > 0 && closed > csv, 'the CSV editor must sit inside a disclosure');
  assert.match(smoke, /closest\('details:not\(\[open\]\)'\)/, 'the smoke click helper must open a closed disclosure');
});

test('the quick entry is one labelled form that agrees with the engine', () => {
  const page = text.find(([name]) => name === 'index.html')[1];
  const quick = page.indexOf('id="quick-entry"');
  const csv = page.indexOf('id="csv-input"');
  assert.equal((page.match(/<form\b/g) ?? []).length, 1, 'the page holds exactly one form');
  assert.ok(quick > 0 && quick < csv, 'the quick entry must come before the CSV editor');
  assert.match(page, /<form class="quick-entry" id="quick-entry" novalidate>/);
  for (const field of QUICK_ENTRY_FIELDS) {
    const meta = CHEMICALS.find(item => item.id === field.id);
    assert.equal(field.unit, meta.unit);
    assert.match(page, new RegExp(`<label for="quick-${field.id}">${meta.label}</label>`));
    assert.match(page, new RegExp(`id="quick-${field.id}-unit">${meta.unit}</span>`));
    assert.match(page, new RegExp(`id="quick-${field.id}"[^>]*aria-describedby="quick-${field.id}-unit quick-hint"`));
  }
  assert.match(page, /<button type="submit" id="quick-apply">/);
});

// node --test scripts/*.test.mjs — the list's format rules and the wall sync, offline.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatProblems, renderCards, readmeWith, MARKERS } from './lib.mjs';
import { sync, describe } from './sync-wall.mjs';

const ok = { npm: 'jane', name: 'Jane Doe', description: 'Backend engineer at Acme.', category: 'people', source: 'pr' };

test('format rules', () => {
  assert.deepEqual(formatProblems({ cards: [ok] }), []);
  const bad = (patch) => formatProblems({ cards: [{ ...ok, ...patch }] });
  assert.ok(bad({ description: 'The best engineer!' }).length, 'superlatives');
  assert.ok(bad({ description: 'No period here' }).length, 'period');
  assert.ok(bad({ description: 'See https://x.com for more.' }).length, 'links');
  assert.ok(bad({ category: 'robots' }).length, 'category');
  assert.ok(bad({ hosted: 'jane' }).length, 'npm and hosted');
  assert.ok(bad({ npm: undefined, hosted: 'jane' }).length, 'hosted cards come from the wall');
  assert.deepEqual(formatProblems({ cards: [{ ...ok, npm: undefined, hosted: 'jane', source: 'wall' }] }), []);
  assert.ok(formatProblems({ cards: [ok, ok] }).some((p) => /twice/.test(p)), 'duplicates');
  assert.ok(bad({ extra: 1 }).length, 'unknown fields');
});

test('rendering: grouped, sorted, escaped', () => {
  const md = renderCards({ cards: [{ ...ok, npm: 'zed', name: 'Zed' }, ok, { ...ok, npm: 'acme', name: 'Acme_Co', category: 'organizations' }] });
  assert.match(md, /### People\n\n- \[`npx jane`\]\(https:\/\/www\.npmjs\.com\/package\/jane\) · \*\*Jane Doe\*\*: Backend engineer at Acme\.\n- \[`npx zed`\]/);
  assert.match(md, /\*\*Acme\\_Co\*\*/);
  const readme = `top\n${MARKERS.START}\nold\n${MARKERS.END}\nbottom\n`;
  assert.equal(readmeWith(readmeWith(readme, { cards: [ok] }), { cards: [ok] }), readmeWith(readme, { cards: [ok] }), 'stable');
});

test('wall sync adds approved cards, removes ones that left, never touches pull-request entries', () => {
  const data = { cards: [ok, { npm: 'gone', name: 'Gone', description: 'Was on the wall once.', category: 'people', source: 'wall' }] };
  const wall = [
    { kind: 'npm', name: 'jane', config: { name: 'Jane Doe' } },
    { kind: 'npm', name: 'newco', config: { type: 'organization', name: 'NewCo', title: 'Product studio', location: 'Berlin · Germany' } },
    { kind: 'pro', name: 'sam', config: { name: 'Sam Lee', title: { en: 'Designer', tr: 'Tasarımcı' }, organization: 'Acme' } },
    { kind: 'pro', name: 'jane-pro', config: { name: 'Jane Doe' } },
  ];
  const { data: out, added, removed } = sync(data, wall);
  assert.deepEqual(added.map((c) => c.npm ?? c.hosted), ['newco', 'sam']);
  assert.deepEqual(removed.map((c) => c.npm), ['gone']);
  assert.equal(out.cards.find((c) => c.npm === 'jane').source, 'pr');
  assert.deepEqual(out.cards.find((c) => c.npm === 'newco'), { npm: 'newco', name: 'NewCo', description: 'Product studio, Berlin.', category: 'organizations', source: 'wall' });
  assert.equal(out.cards.find((c) => c.hosted === 'sam').description, 'Designer, Acme.');
  assert.deepEqual(formatProblems(out), []);
  assert.deepEqual(sync(out, wall).added, [], 'idempotent');
});

test('descriptions from cards', () => {
  assert.equal(describe({ tagline: '@handle' }), 'Business card.');
  assert.equal(describe({ tagline: 'Calm software for small teams!' }), 'Calm software for small teams.');
  assert.ok(describe({ title: 'x'.repeat(200) }).length <= 100);
});

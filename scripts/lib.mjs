// Shared by build.mjs, check.mjs and sync-wall.mjs. No dependencies: Node 20+ (global fetch).
import { readFileSync, writeFileSync } from 'node:fs';

export const ROOT = new URL('..', import.meta.url).pathname;
export const CATEGORIES = {
  people: 'People',
  organizations: 'Companies and studios',
  projects: 'Open-source projects',
  events: 'Events and communities',
};
export const SOURCES = ['pr', 'wall'];
const NPM_NAME = /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/;
const HANDLE = /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$/;

export const loadCards = () => JSON.parse(readFileSync(`${ROOT}cards.json`, 'utf8'));
export function saveCards(data) {
  writeFileSync(`${ROOT}cards.json`, `${JSON.stringify(data, null, 2)}\n`);
}

/** The command people type, and the link for an entry. */
export const commandOf = (c) => (c.npm ? `npx ${c.npm}` : `npx termcard ${c.hosted}`);
export const linkOf = (c) => (c.npm ? `https://www.npmjs.com/package/${c.npm}` : `https://termcard.dev/${c.hosted}`);
const key = (c) => c.npm ?? `termcard ${c.hosted}`;
const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) || key(a).localeCompare(key(b));

/** Problems with the file itself (no network). */
export function formatProblems(data) {
  const problems = [];
  const seen = new Set();
  if (!Array.isArray(data?.cards)) return ['cards.json: "cards" must be a list'];
  data.cards.forEach((c, i) => {
    const at = `cards[${i}] (${c?.name ?? '?'})`;
    const allowed = ['npm', 'hosted', 'name', 'description', 'category', 'source'];
    for (const k of Object.keys(c ?? {})) if (!allowed.includes(k)) problems.push(`${at}: unknown field "${k}"`);
    if (Boolean(c.npm) === Boolean(c.hosted)) problems.push(`${at}: give exactly one of "npm" (a package name) or "hosted" (a termcard.dev name)`);
    if (c.npm && !NPM_NAME.test(c.npm)) problems.push(`${at}: "${c.npm}" is not an npm package name`);
    if (c.hosted && !HANDLE.test(c.hosted)) problems.push(`${at}: "${c.hosted}" is not a termcard.dev name`);
    if (typeof c.name !== 'string' || !c.name.trim() || c.name.length > 60) problems.push(`${at}: "name" is required, up to 60 characters`);
    if (typeof c.description !== 'string' || c.description.length < 10 || c.description.length > 100) problems.push(`${at}: "description" must be 10 to 100 characters`);
    else {
      if (!/[.]$/.test(c.description)) problems.push(`${at}: "description" ends with a period`);
      if (/https?:\/\/|www\./i.test(c.description)) problems.push(`${at}: no links in "description"`);
      if (/!|\b(best|awesome|amazing|world[- ]class|#1|number one)\b/i.test(c.description)) problems.push(`${at}: keep "description" factual (no superlatives or exclamation marks)`);
    }
    if (!(c.category in CATEGORIES)) problems.push(`${at}: "category" is one of ${Object.keys(CATEGORIES).join(', ')}`);
    if (!SOURCES.includes(c.source)) problems.push(`${at}: "source" is "pr" (added by hand) or "wall" (from termcard.dev/wall)`);
    if (c.hosted && c.source !== 'wall') problems.push(`${at}: cards hosted on termcard.dev join through the card wall (termcard.dev/wall)`);
    const k = key(c);
    if (seen.has(k)) problems.push(`${at}: ${commandOf(c)} is listed twice`);
    seen.add(k);
  });
  return problems;
}

/** Problems found online: the npm package is a live Termcard card; a hosted card is on the wall. */
export async function onlineProblems(data, { fetch: get = globalThis.fetch } = {}) {
  const problems = [];
  const wall = data.cards.some((c) => c.hosted) ? await wallCards(get) : [];
  for (const c of data.cards) {
    const at = `${commandOf(c)} (${c.name})`;
    if (c.npm) {
      const res = await get(`https://registry.npmjs.org/${c.npm.replace('/', '%2f')}/latest`, { headers: { accept: 'application/json' } });
      if (res.status === 404) { problems.push(`${at}: no such package on npm`); continue; }
      if (!res.ok) { problems.push(`${at}: npm answered ${res.status}; try again`); continue; }
      const info = await res.json();
      if (!info.dependencies?.termcard) problems.push(`${at}: the package doesn't depend on termcard, so it isn't a Termcard card`);
      if (info.deprecated) problems.push(`${at}: the package is deprecated`);
    } else if (!wall.some((w) => w.kind === 'pro' && w.name === c.hosted)) {
      problems.push(`${at}: not on the card wall any more`);
    }
  }
  return problems;
}

export async function wallCards(get = globalThis.fetch) {
  const res = await get('https://termcard.dev/api/wall', { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`termcard.dev/api/wall answered ${res.status}`);
  return (await res.json()).cards ?? [];
}

const escapeMd = (s) => String(s).replace(/([\\`*_[\]<>|])/g, '\\$1');

/** The generated part of README.md. */
export function renderCards(data) {
  const out = [];
  for (const [id, title] of Object.entries(CATEGORIES)) {
    const list = data.cards.filter((c) => c.category === id).sort(byName);
    if (!list.length) continue;
    out.push(`### ${title}`, '');
    for (const c of list) out.push(`- [\`${commandOf(c)}\`](${linkOf(c)}) · **${escapeMd(c.name)}**: ${escapeMd(c.description)}`);
    out.push('');
  }
  return out.join('\n').trimEnd();
}

const START = '<!-- cards:start (generated from cards.json by scripts/build.mjs; edit cards.json) -->';
const END = '<!-- cards:end -->';
export function readmeWith(readme, data) {
  const a = readme.indexOf(START);
  const b = readme.indexOf(END);
  if (a < 0 || b < a) throw new Error('README.md: the cards markers are missing');
  return `${readme.slice(0, a + START.length)}\n\n${renderCards(data)}\n\n${readme.slice(b)}`;
}
export const MARKERS = { START, END };

// node scripts/sync-wall.mjs — brings the cards from termcard.dev/wall into cards.json and README.md.
// Their owners confirmed by email and Termcard reviewed them, and the wall tells them the card is listed here too.
//   adds approved wall cards that aren't listed yet (by command or by name)
//   removes entries with "source": "wall" that left the wall (unpublished, removed, or a paused Pro plan)
// Entries added by pull request ("source": "pr") are never touched. Prints a summary for the pull request body.
import { readFileSync, writeFileSync } from 'node:fs';
import { ROOT, loadCards, saveCards, wallCards, readmeWith, formatProblems, commandOf } from './lib.mjs';

const loc = (v) => (v == null ? '' : typeof v === 'string' ? v : v.en ?? Object.values(v)[0] ?? '');
const clip = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/[\s,.;:–-]+\S*$/, '')}…`);

export function describe(config) {
  const title = loc(config.title).trim();
  const org = loc(config.organization).trim();
  const tagline = loc(config.tagline).trim().replace(/^@\S+$/, '');
  const where = loc(config.location).trim().split('·')[0].trim();
  let text = [title, org].filter(Boolean).join(', ') || tagline || (config.type === 'organization' ? 'Organization card' : 'Business card');
  if (where && text.length + where.length < 80) text += `, ${where}`;
  text = clip(text.replace(/[.!]+$/, ''), 98);
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`.replace(/…\.$/, '….');
}

export function entryOf(w) {
  const config = w.config ?? {};
  const name = (typeof config.name === 'string' ? config.name : loc(config.name)).trim().slice(0, 60) || w.name;
  return {
    ...(w.kind === 'pro' ? { hosted: w.name } : { npm: w.name }),
    name,
    description: describe(config),
    category: config.type === 'organization' ? 'organizations' : 'people',
    source: 'wall',
  };
}

export function sync(data, wall) {
  const added = [];
  const removed = [];
  const onWall = new Set(wall.map((w) => (w.kind === 'pro' ? `termcard ${w.name}` : w.name)));
  const cards = data.cards.filter((c) => {
    if (c.source !== 'wall') return true;
    const keep = onWall.has(c.npm ?? `termcard ${c.hosted}`);
    if (!keep) removed.push(c);
    return keep;
  });
  for (const w of wall) {
    const entry = entryOf(w);
    const same = (c) => (c.npm && c.npm === entry.npm) || (c.hosted && c.hosted === entry.hosted) || c.name.toLowerCase() === entry.name.toLowerCase();
    if (cards.some(same)) continue;
    if (formatProblems({ cards: [entry] }).length) continue; // e.g. a name too long to list; the wall still shows it
    cards.push(entry);
    added.push(entry);
  }
  return { data: { ...data, cards }, added, removed };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { data, added, removed } = sync(loadCards(), await wallCards());
  if (!added.length && !removed.length) {
    console.log('Nothing new on the card wall.');
    process.exit(0);
  }
  saveCards(data);
  const path = `${ROOT}README.md`;
  writeFileSync(path, readmeWith(readFileSync(path, 'utf8'), data));
  const lines = [
    ...added.map((c) => `- Adds \`${commandOf(c)}\` (${c.name}): ${c.description}`),
    ...removed.map((c) => `- Removes \`${commandOf(c)}\` (${c.name}): no longer on the card wall`),
  ];
  writeFileSync(`${ROOT}.sync-summary.md`, `${lines.join('\n')}\n`);
  console.log(lines.join('\n'));
}

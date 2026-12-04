// node scripts/check.mjs [--offline] — the list's rules (CONTRIBUTING.md), run on every pull request and weekly:
// the file's format, README.md generated from it, and (online) every card still live on npm or the wall.
import { readFileSync } from 'node:fs';
import { ROOT, loadCards, formatProblems, onlineProblems, readmeWith } from './lib.mjs';

const data = loadCards();
const problems = formatProblems(data);
if (!problems.length) {
  const readme = readFileSync(`${ROOT}README.md`, 'utf8');
  if (readmeWith(readme, data) !== readme) problems.push('README.md is out of date: run `node scripts/build.mjs` and commit the result');
  if (!process.argv.includes('--offline')) problems.push(...(await onlineProblems(data)));
}
if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'));
  process.exit(1);
}
console.log(`✓ ${data.cards.length} cards, all good`);

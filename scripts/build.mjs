// node scripts/build.mjs — writes the card list in README.md from cards.json (after checking the file).
import { readFileSync, writeFileSync } from 'node:fs';
import { ROOT, loadCards, formatProblems, readmeWith } from './lib.mjs';

const data = loadCards();
const problems = formatProblems(data);
if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'));
  process.exit(1);
}
const path = `${ROOT}README.md`;
writeFileSync(path, readmeWith(readFileSync(path, 'utf8'), data));
console.log(`✓ README.md: ${data.cards.length} cards`);

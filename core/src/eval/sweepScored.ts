import { readFileSync } from 'node:fs';
import { countAt, upperBound } from './metrics.js';
import type { Scored } from './metrics.js';

type ScoredPair = Scored & { source: string };

const all: ScoredPair[] = JSON.parse(readFileSync('core/data/scored.json', 'utf8'));
const only = process.argv[2];
const items = only ? all.filter((p) => p.source === only) : all;

console.log(`items: ${items.length}${only ? ` (source: ${only})` : ' (all sources)'}`);
console.log('threshold  hitRate  falseHits  wrongOfHits  upper95');

for (let k = 50; k <= 98; k += 2) {
  const t = k / 100;
  const c = countAt(items, t);
  const hits = c.correctHits + c.falseHits;
  const hitRate = ((hits / items.length) * 100).toFixed(1);
  const wrong = hits === 0 ? '-' : `${((c.falseHits / hits) * 100).toFixed(1)}%`;
  const upper = hits === 0 ? '-' : `${(upperBound(c.falseHits, hits) * 100).toFixed(1)}%`;
  console.log(`${t.toFixed(2)}       ${hitRate}%    ${c.falseHits}          ${wrong}        ${upper}`);
}

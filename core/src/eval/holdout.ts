import { readFileSync } from 'node:fs';
import { countAt, upperBound } from './metrics.js';
import type { Scored } from './metrics.js';

const all: Scored[] = JSON.parse(readFileSync('core/data/qqpScored.json', 'utf8'));
const tune = all.filter((_, i) => i % 2 === 0);
const test = all.filter((_, i) => i % 2 === 1);

function stats(items: Scored[], t: number) {
  const same = items.filter((i) => i.same).length;
  const diff = items.length - same;
  const c = countAt(items, t);
  return {
    paraphraseHit: (c.correctHits / same) * 100,
    falseHitRate: (c.falseHits / diff) * 100,
    upper: upperBound(c.falseHits, diff) * 100,
    falseHits: c.falseHits,
    diff,
  };
}

const target = Number(process.argv[2] ?? 5);
let chosen = -1;
for (let k = 50; k <= 99; k++) {
  if (stats(tune, k / 100).upper <= target) {
    chosen = k / 100;
    break;
  }
}
if (chosen < 0) {
  console.log(`no threshold reaches upper95 <= ${target}% on the tuning half`);
  process.exit(0);
}

console.log(`target: upper95 <= ${target}%   chosen threshold: ${chosen.toFixed(2)}`);
for (const [name, items] of [['tuning half', tune], ['held-out half', test]] as const) {
  const s = stats(items, chosen);
  console.log(
    `${name}: ${items.length} pairs, DIFF ${s.diff}, duplicates caught ${s.paraphraseHit.toFixed(1)}%, ` +
      `false hits ${s.falseHits} (${s.falseHitRate.toFixed(1)}%), upper95 ${s.upper.toFixed(1)}%`,
  );
}
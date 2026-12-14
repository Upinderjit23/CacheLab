import { readFileSync } from 'node:fs';
import { countAt, upperBound } from './metrics.js';
import type { Scored } from './metrics.js';

const items: Scored[] = JSON.parse(readFileSync('core/data/qqpScored.json', 'utf8'));
const sameCount = items.filter((i) => i.same).length;
const diffCount = items.length - sameCount;
console.log(`items: ${items.length}  SAME: ${sameCount}  DIFF: ${diffCount}`);

function row(t: number) {
  const c = countAt(items, t);
  return {
    paraphraseHit: (c.correctHits / sameCount) * 100,
    falseHitRate: (c.falseHits / diffCount) * 100,
    upper: upperBound(c.falseHits, diffCount) * 100,
    falseHits: c.falseHits,
  };
}

console.log('threshold  paraphraseHit  falseHits  falseHitRate  upper95');
for (let k = 50; k <= 98; k += 2) {
  const t = k / 100;
  const r = row(t);
  console.log(
    `${t.toFixed(2)}       ${r.paraphraseHit.toFixed(1)}%         ${r.falseHits}          ${r.falseHitRate.toFixed(1)}%         ${r.upper.toFixed(1)}%`,
  );
}

for (const target of [5, 1]) {
  let found = false;
  for (let k = 50; k <= 99; k++) {
    const t = k / 100;
    const r = row(t);
    if (r.upper <= target) {
      console.log(
        `\nlowest threshold with upper95 <= ${target}%: ${t.toFixed(2)} (catches ${r.paraphraseHit.toFixed(1)}% of duplicates)`,
      );
      found = true;
      break;
    }
  }
  if (!found) console.log(`\nno threshold reaches upper95 <= ${target}%`);
}
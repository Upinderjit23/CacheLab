import { readFileSync } from 'node:fs';
import { countAt, upperBound } from './metrics.js';
import type { Scored } from './metrics.js';
import { numbersDiffer, namesDiffer, numbersConflict } from '../domain/guardrails.js';

type Qqp = Scored & { a: string; b: string };

const target = Number(process.argv[2] ?? 5);
const dev: Qqp[] = JSON.parse(readFileSync('core/data/qqpScored.json', 'utf8'));
const freshAll: Qqp[] = JSON.parse(readFileSync('core/data/qqpFreshScored.json', 'utf8'));

const seen = new Set<string>();
for (const p of dev) {
  seen.add(p.a);
  seen.add(p.b);
}
const fresh = freshAll.filter((p) => !seen.has(p.a) && !seen.has(p.b));
console.log(`dev pairs: ${dev.length}`);
console.log(`fresh pairs: ${freshAll.length}, after removing overlap: ${fresh.length}`);
console.log(`target: ceiling <= ${target}%\n`);

const rules: [string, (a: string, b: string) => boolean][] = [
  ['no guardrail', () => false],
  ['numbers differ', numbersDiffer],
  ['numbers conflict', numbersConflict],
  ['names only', namesDiffer],
];

function apply(items: Qqp[], block: (a: string, b: string) => boolean): Scored[] {
  return items.map((p) => ({ score: block(p.a, p.b) ? 0 : p.score, same: p.same }));
}

function stats(items: Scored[], t: number) {
  const same = items.filter((i) => i.same).length;
  const diff = items.length - same;
  const c = countAt(items, t);
  return {
    caught: (c.correctHits / same) * 100,
    falseHits: c.falseHits,
    rate: (c.falseHits / diff) * 100,
    upper: upperBound(c.falseHits, diff) * 100,
  };
}

console.log('rule              threshold  caught   falseHits  rate    ceiling');
for (const [name, block] of rules) {
  const devItems = apply(dev, block);
  let chosen = -1;
  for (let k = 50; k <= 99; k++) {
    if (stats(devItems, k / 100).upper <= target) {
      chosen = k / 100;
      break;
    }
  }
  if (chosen < 0) {
    console.log(`${name.padEnd(17)} no threshold reaches the target on the dev data`);
    continue;
  }
  const s = stats(apply(fresh, block), chosen);
  console.log(
    `${name.padEnd(17)} ${chosen.toFixed(2)}       ${s.caught.toFixed(1)}%   ` +
      `${String(s.falseHits).padEnd(10)} ${s.rate.toFixed(1)}%   ${s.upper.toFixed(1)}%`,
  );
}
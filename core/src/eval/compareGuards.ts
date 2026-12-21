import { readFileSync } from 'node:fs';
import { countAt, upperBound } from './metrics.js';
import type { Scored } from './metrics.js';
import { numbersDiffer, namesDiffer, numbersConflict } from '../domain/guardrails.js';

type Qqp = Scored & { a: string; b: string };

const target = Number(process.argv[2] ?? 5);
const file = process.argv[3] ?? 'core/data/qqpScored.json';
const all: Qqp[] = JSON.parse(readFileSync(file, 'utf8'));

const rules: [string, (a: string, b: string) => boolean][] = [
  ['no guardrail', () => false],
  ['names only', namesDiffer],
  ['numbers differ', numbersDiffer],
  ['numbers conflict', numbersConflict],
  ['numbers + names', (a, b) => numbersDiffer(a, b) || namesDiffer(a, b)],
];

function stats(items: Scored[], t: number) {
  const same = items.filter((i) => i.same).length;
  const diff = items.length - same;
  const c = countAt(items, t);
  return {
    caught: (c.correctHits / same) * 100,
    falseHits: c.falseHits,
    upper: upperBound(c.falseHits, diff) * 100,
  };
}

console.log(`file: ${file}  pairs: ${all.length}  target: ceiling <= ${target}%`);
console.log('rule              blocksDup  threshold  caught   falseHits  ceiling');
for (const [name, block] of rules) {
  const items: Scored[] = all.map((p) => ({
    score: block(p.a, p.b) ? 0 : p.score,
    same: p.same,
  }));
  const blockedDup = all.filter((p) => p.same && block(p.a, p.b)).length;
  const tune = items.filter((_, i) => i % 2 === 0);
  const test = items.filter((_, i) => i % 2 === 1);
  let chosen = -1;
  for (let k = 50; k <= 99; k++) {
    if (stats(tune, k / 100).upper <= target) {
      chosen = k / 100;
      break;
    }
  }
  if (chosen < 0) {
    console.log(`${name.padEnd(17)} no threshold reaches the target`);
    continue;
  }
  const s = stats(test, chosen);
  console.log(
    `${name.padEnd(17)} ${String(blockedDup).padEnd(10)} ${chosen.toFixed(2)}       ` +
      `${s.caught.toFixed(1)}%   ${String(s.falseHits).padEnd(10)} ${s.upper.toFixed(1)}%`,
  );
}
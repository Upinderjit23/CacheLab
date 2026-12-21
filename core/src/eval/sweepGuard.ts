import { readFileSync } from 'node:fs';
import { countAt, upperBound } from './metrics.js';
import type { Scored } from './metrics.js';
import { numbersDiffer, namesDiffer, numbersConflict } from '../domain/guardrails.js';

type Qqp = Scored & { a: string; b: string };

const all: Qqp[] = JSON.parse(readFileSync('core/data/qqpScored.json', 'utf8'));
const target = Number(process.argv[2] ?? 5);

const mode = process.argv[3] ?? 'numbers';
const shouldBlock = (a: string, b: string) =>
  mode === 'conflict'
    ? numbersConflict(a, b)
    : mode === 'numbers'
      ? numbersDiffer(a, b)
      : mode === 'names'
        ? namesDiffer(a, b)
        : numbersDiffer(a, b) || namesDiffer(a, b);
console.log(`guardrail mode: ${mode}`);

const plain: Scored[] = all.map((p) => ({ score: p.score, same: p.same }));
const guarded: Scored[] = all.map((p) => ({
  score: shouldBlock(p.a, p.b) ? 0 : p.score,
  same: p.same,
}));

const sameTotal = all.filter((p) => p.same).length;
const diffTotal = all.length - sameTotal;
const blockedSame = all.filter((p) => p.same && shouldBlock(p.a, p.b)).length;
const blockedDiff = all.filter((p) => !p.same && shouldBlock(p.a, p.b)).length;
console.log(`guardrail blocks ${blockedSame} of ${sameTotal} duplicates`);
console.log(`guardrail blocks ${blockedDiff} of ${diffTotal} different-meaning pairs\n`);

function stats(items: Scored[], t: number) {
  const same = items.filter((i) => i.same).length;
  const diff = items.length - same;
  const c = countAt(items, t);
  return {
    caught: (c.correctHits / same) * 100,
    rate: (c.falseHits / diff) * 100,
    upper: upperBound(c.falseHits, diff) * 100,
    falseHits: c.falseHits,
  };
}

function run(name: string, items: Scored[]) {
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
    console.log(`${name}: no threshold reaches upper95 <= ${target}%`);
    return;
  }
  const s = stats(test, chosen);
  console.log(
    `${name}: threshold ${chosen.toFixed(2)}, held-out duplicates caught ${s.caught.toFixed(1)}%, ` +
      `false hits ${s.falseHits} (${s.rate.toFixed(1)}%), upper95 ${s.upper.toFixed(1)}%`,
  );
}

console.log(`target: upper95 <= ${target}%`);
run('threshold only     ', plain);
run('threshold + guards ', guarded);
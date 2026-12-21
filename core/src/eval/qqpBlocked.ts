import { readFileSync } from 'node:fs';
import { numbersDiffer } from '../domain/guardrails.js';

type QqpScored = { score: number; same: boolean; a: string; b: string };

const count = Number(process.argv[2] ?? 15);
const nums = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []).join(',');

const all: QqpScored[] = JSON.parse(readFileSync('core/data/qqpScored.json', 'utf8'));
const blocked = all.filter((p) => p.same && numbersDiffer(p.a, p.b));
console.log(`duplicates blocked by the numbers rule: ${blocked.length}\n`);

const sample = blocked.sort(() => Math.random() - 0.5).slice(0, count);
for (const p of sample) {
  console.log(`score ${p.score.toFixed(3)}   numbers A: [${nums(p.a)}]  numbers B: [${nums(p.b)}]`);
  console.log(`  A: ${p.a.slice(0, 140)}`);
  console.log(`  B: ${p.b.slice(0, 140)}\n`);
}
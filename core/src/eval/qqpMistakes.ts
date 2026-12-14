import { readFileSync } from 'node:fs';

type QqpScored = { score: number; same: boolean; a: string; b: string };

const lo = Number(process.argv[2] ?? 0.9);
const hi = Number(process.argv[3] ?? 1);
const count = Number(process.argv[4] ?? 15);

const all: QqpScored[] = JSON.parse(readFileSync('core/data/qqpScored.json', 'utf8'));
const mistakes = all.filter((p) => !p.same && p.score >= lo && p.score <= hi);
console.log(`different-meaning pairs with score ${lo} to ${hi}: ${mistakes.length}\n`);

const sample = mistakes.sort(() => Math.random() - 0.5).slice(0, count);
for (const p of sample) {
  console.log(`${p.score.toFixed(3)}`);
  console.log(`  A: ${p.a.slice(0, 150)}`);
  console.log(`  B: ${p.b.slice(0, 150)}\n`);
}
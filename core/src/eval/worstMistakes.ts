import { readFileSync } from 'node:fs';

type Item = { id: number; source: string; label: string; prompt: string };
type ScoredPair = { score: number; same: boolean; source: string; aId: number; bId: number };

const lo = Number(process.argv[2] ?? 0.78);
const hi = Number(process.argv[3] ?? 0.84);
const count = Number(process.argv[4] ?? 12);

const items: Item[] = JSON.parse(readFileSync('core/data/sample.json', 'utf8'));
const pairs: ScoredPair[] = JSON.parse(readFileSync('core/data/scored.json', 'utf8'));

const lookup = new Map<string, Item>();
for (const it of items) lookup.set(`${it.source}:${it.id}`, it);

const seen = new Set<string>();
const unique = pairs.filter((p) => {
  const key = `${p.source}:${Math.min(p.aId, p.bId)}:${Math.max(p.aId, p.bId)}`;
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});

const uniqueDiff = unique.filter((p) => !p.same).length;
console.log(`pairs: ${pairs.length}, unique: ${unique.length}`);
console.log(`unique SAME: ${unique.length - uniqueDiff}, unique DIFF: ${uniqueDiff}`);

const only = process.argv[5];
const inRange = unique.filter(
  (p) => !p.same && p.score >= lo && p.score <= hi && (!only || p.source === only),
);
console.log(`unique mistakes with score ${lo} to ${hi}: ${inRange.length}\n`);

const sample = inRange.sort(() => Math.random() - 0.5).slice(0, count);
const strip = (s: string) => s.replace('Which category does the text belong to? ', '');

for (const p of sample) {
  const a = lookup.get(`${p.source}:${p.aId}`);
  const b = lookup.get(`${p.source}:${p.bId}`);
  if (!a || !b) continue;
  console.log(`${p.score.toFixed(3)}  [${p.source}]`);
  console.log(`  A (${a.label}): ${strip(a.prompt).slice(0, 130)}`);
  console.log(`  B (${b.label}): ${strip(b.prompt).slice(0, 130)}\n`);
}
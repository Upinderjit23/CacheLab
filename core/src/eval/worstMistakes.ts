import { readFileSync } from 'node:fs';

type Item = { id: number; source: string; label: string; prompt: string };
type ScoredPair = { score: number; same: boolean; source: string; aId: number; bId: number };

const items: Item[] = JSON.parse(readFileSync('core/data/sample.json', 'utf8'));
const pairs: ScoredPair[] = JSON.parse(readFileSync('core/data/scored.json', 'utf8'));

const lookup = new Map<string, Item>();
for (const it of items) lookup.set(`${it.source}:${it.id}`, it);

const worst = pairs
  .filter((p) => !p.same)
  .sort((x, y) => y.score - x.score)
  .slice(0, 12);

for (const p of worst) {
  const a = lookup.get(`${p.source}:${p.aId}`);
  const b = lookup.get(`${p.source}:${p.bId}`);
  if (!a || !b) continue;
  console.log(`${p.score.toFixed(3)}  [${p.source}]`);
  console.log(`  A (${a.label}): ${a.prompt.slice(0, 160)}`);
  console.log(`  B (${b.label}): ${b.prompt.slice(0, 160)}\n`);
}
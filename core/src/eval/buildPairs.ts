import { readFileSync, writeFileSync } from 'node:fs';
import { cosineSimilarity } from '../domain/similarity.js';

type Item = {
  id: number;
  source: string;
  label: string;
  prompt: string;
  emb: number[];
};

type ScoredPair = {
  score: number;
  same: boolean;
  source: string;
  aId: number;
  bId: number;
};

const items: Item[] = JSON.parse(readFileSync('core/data/sample.json', 'utf8'));

const bySource = new Map<string, Item[]>();
for (const it of items) {
  const list = bySource.get(it.source) ?? [];
  list.push(it);
  bySource.set(it.source, list);
}

const out: ScoredPair[] = [];

for (const [source, list] of bySource) {
  console.log(`matching ${source}: ${list.length} prompts`);
  for (const a of list) {
    let best: Item | null = null;
    let bestScore = -Infinity;
    for (const b of list) {
      if (b.id === a.id || b.prompt === a.prompt) continue;
      const s = cosineSimilarity(a.emb, b.emb);
      if (s > bestScore) {
        bestScore = s;
        best = b;
      }
    }
    if (best) {
      out.push({
        score: bestScore,
        same: a.label === best.label,
        source,
        aId: a.id,
        bId: best.id,
      });
    }
  }
}

writeFileSync('core/data/scored.json', JSON.stringify(out));

console.log('total pairs:', out.length);
console.log('SAME:', out.filter((p) => p.same).length);
console.log('DIFF:', out.filter((p) => !p.same).length);
for (const source of bySource.keys()) {
  const mine = out.filter((p) => p.source === source);
  const same = mine.filter((p) => p.same).length;
  console.log(`${source}: SAME ${same}, DIFF ${mine.length - same}`);
}
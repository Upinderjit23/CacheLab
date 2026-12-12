import { embed } from '../adapters/embedder.js';
import { cosineSimilarity } from '../domain/similarity.js';
import { pairs } from './pairs.js';
import { countAt, upperBound } from './metrics.js';
import type { Scored } from './metrics.js';

const texts = pairs.flatMap((p) => [p.a, p.b]);
const vectors = await embed(texts);

const items: Scored[] = pairs.map((p, i) => ({
  score: cosineSimilarity(vectors[2 * i], vectors[2 * i + 1]),
  same: p.same,
}));

const falseHitWeight = 10;
const diffCount = items.filter((i) => !i.same).length;

console.log('threshold  falseHits  falseMisses  cost  fhRate  fhUpper95');
for (let t = 0.5; t <= 0.951; t += 0.05) {
  const c = countAt(items, t);
  const cost = falseHitWeight * c.falseHits + c.falseMisses;
  const rate = diffCount === 0 ? 0 : c.falseHits / diffCount;
  const upper = upperBound(c.falseHits, diffCount);
  console.log(
    `${t.toFixed(2)}       ${c.falseHits}          ${c.falseMisses}            ${cost}     ${(rate * 100).toFixed(1)}%   ${(upper * 100).toFixed(1)}%`,
  );
} 
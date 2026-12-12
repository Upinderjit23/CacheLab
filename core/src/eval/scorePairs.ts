import { embed } from '../adapters/embedder.js';
import { cosineSimilarity } from '../domain/similarity.js';
import { pairs } from './pairs.js';

const texts = pairs.flatMap((p) => [p.a, p.b]);
const vectors = await embed(texts);

for (let i = 0; i < pairs.length; i++) {
  const score = cosineSimilarity(vectors[2 * i], vectors[2 * i + 1]);
  const label = pairs[i].same ? 'SAME' : 'DIFF';
  console.log(`${label}  ${score.toFixed(3)}  "${pairs[i].a}"  vs  "${pairs[i].b}"`);
}
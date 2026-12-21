import { readFileSync, writeFileSync } from 'node:fs';
import { embed } from '../adapters/embedder.js';
import { cosineSimilarity } from '../domain/similarity.js';

type QqpPair = { idx: number; a: string; b: string; same: boolean };
type QqpScored = { score: number; same: boolean; a: string; b: string };

const inFile = process.argv[2] ?? 'core/data/qqp.json';
const outFile = process.argv[3] ?? 'core/data/qqpScored.json';
const pairs: QqpPair[] = JSON.parse(readFileSync(inFile, 'utf8'));
const batch = 100;
const out: QqpScored[] = [];

for (let start = 0; start < pairs.length; start += batch) {
  const chunk = pairs.slice(start, start + batch);
  const texts = chunk.flatMap((p) => [p.a, p.b]);
  const vectors = await embed(texts);
  chunk.forEach((p, i) => {
    out.push({
      score: cosineSimilarity(vectors[2 * i], vectors[2 * i + 1]),
      same: p.same,
      a: p.a,
      b: p.b,
    });
  });
  console.log(`scored ${out.length}/${pairs.length}`);
}

writeFileSync(outFile, JSON.stringify(out));

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const sameScores = out.filter((p) => p.same).map((p) => p.score);
const diffScores = out.filter((p) => !p.same).map((p) => p.score);
console.log('saved pairs:', out.length);
console.log('average score, SAME pairs:', mean(sameScores).toFixed(3));
console.log('average score, DIFF pairs:', mean(diffScores).toFixed(3));
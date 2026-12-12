import { createRedisClient } from './redisClient.js';
import { searchNearest } from './vectorStore.js';
import { embed } from './embedder.js';

const newQuestions = [
  'I forgot my password, what should I do?',
  'How do I cancel my account?',
  'Where is the nearest bus station?',
];

const client = createRedisClient();
client.on('error', (err) => console.error('Redis error:', err));
await client.connect();

const vectors = await embed(newQuestions);
for (let i = 0; i < newQuestions.length; i++) {
  const hits = await searchNearest(client, 'idx:test', vectors[i], 1);
  if (hits.length === 0) {
    console.log(`"${newQuestions[i]}" -> no stored questions found`);
    continue;
  }
  const best = hits[0];
  console.log(`"${newQuestions[i]}"`);
  console.log(`   nearest: "${best.text}"  similarity: ${best.similarity.toFixed(3)}\n`);
}

await client.quit();
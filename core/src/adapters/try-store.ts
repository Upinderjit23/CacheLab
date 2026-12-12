import { createRedisClient } from './redisClient.js';
import { createIndex, addDocument } from './vectorStore.js';
import { embed } from './embedder.js';

const questions = [
  'How do I reset my password?',
  'How do I cancel my order?',
  'What are your opening hours?',
  'How can I update my billing address?',
];

const client = createRedisClient();
client.on('error', (err) => console.error('Redis error:', err));
await client.connect();

await createIndex(client, 'idx:test', 'test:');

const vectors = await embed(questions);
for (let i = 0; i < questions.length; i++) {
  await addDocument(client, `test:${i}`, questions[i], vectors[i]);
}

for (let i = 0; i < questions.length; i++) {
  console.log(`test:${i} ->`, await client.hGet(`test:${i}`, 'text'));
}

await client.quit();
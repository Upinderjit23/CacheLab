import { createRedisClient } from './redisClient.js';
import { RedisStore } from './redisStore.js';
import { embed } from './embedder.js';

const client = createRedisClient();
client.on('error', (err) => console.error('Redis error:', err));
await client.connect();

// Start clean so the test gives the same result every time.
try {
  await client.sendCommand(['FT.DROPINDEX', 'idx:cachetest', 'DD']);
} catch {
  // index did not exist yet
}
await client.del('meta:cachetest:nextId');

const store = new RedisStore(client, 'idx:cachetest', 'cachetest:');
await store.init();

const texts = [
  'How do I reset my password?',
  'How do I cancel my order?',
  'What are your opening hours?',
];
const answers = [
  'Use the reset link on the login page.',
  'Open Orders and press Cancel.',
  'We are open 9 to 5.',
];
const vectors = await embed(texts);
for (let i = 0; i < texts.length; i++) {
  console.log('stored', await store.add(texts[i], vectors[i], answers[i]));
}

const [query] = await embed(['I forgot my password, what should I do?']);
const hits = await store.nearest(query, 2);
console.log(hits.map((h) => `${h.key} "${h.text}" ${h.similarity.toFixed(3)}`));
console.log('answer:', await store.getAnswer(hits[0].key));
console.log('missing:', await store.getAnswer('cachetest:999'));

await client.quit();
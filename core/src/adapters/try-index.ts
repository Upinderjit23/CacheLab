import { createRedisClient } from './redisClient.js';
import { createIndex } from './vectorStore.js';

const client = createRedisClient();
client.on('error', (err) => console.error('Redis error:', err));
await client.connect();

await createIndex(client, 'idx:test', 'test:');
console.log('Indexes in Redis:', await client.sendCommand(['FT._LIST']));

await client.quit();
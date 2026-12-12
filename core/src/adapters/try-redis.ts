import { createRedisClient } from './redisClient.js';

const client = createRedisClient();
client.on('error', (err) => console.error('Redis error:', err));

await client.connect();
console.log('PING ->', await client.ping());
await client.quit();

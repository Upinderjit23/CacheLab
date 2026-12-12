import { createClient } from 'redis';

// Read settings from the .env file in the folder the program runs from.
try {
  process.loadEnvFile();
} catch {
  // No .env file found, so the default address below is used.
}

export function createRedisClient() {
  return createClient({ url: process.env.REDIS_URL ?? 'redis://localhost:6379' });
}
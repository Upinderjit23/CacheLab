import type { createRedisClient } from './redisClient.js';
import { createIndex, searchNearest, toBuffer } from './vectorStore.js';
import type { Candidate } from '../domain/decide.js';

type RedisClient = ReturnType<typeof createRedisClient>;

export class RedisStore {
  private client: RedisClient;
  private indexName: string;
  private prefix: string;
  private dim: number;

  constructor(client: RedisClient, indexName = 'idx:cache', prefix = 'cache:', dim = 384) {
    this.client = client;
    this.indexName = indexName;
    this.prefix = prefix;
    this.dim = dim;
  }

  async init(): Promise<void> {
    await createIndex(this.client, this.indexName, this.prefix, this.dim);
  }

  async add(text: string, vector: number[], answer: string): Promise<string> {
    const id = await this.client.incr(`meta:${this.prefix}nextId`);
    const key = `${this.prefix}${id}`;
    await this.client.hSet(key, { text, embedding: toBuffer(vector), answer });
    return key;
  }

  async nearest(vector: number[], k = 1): Promise<Candidate[]> {
    return searchNearest(this.client, this.indexName, vector, k);
  }

  async getAnswer(key: string): Promise<string | undefined> {
    const value = await this.client.hGet(key, 'answer');
    return value ?? undefined;
  }
}
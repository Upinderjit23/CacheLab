import type { createRedisClient } from './redisClient.js';

type RedisClient = ReturnType<typeof createRedisClient>;

// Creates a vector index. Redis indexes every hash whose key starts with `prefix`.
export async function createIndex(
  client: RedisClient,
  indexName: string,
  prefix: string,
  dim = 384,
): Promise<void> {
  try {
    await client.sendCommand([
      'FT.CREATE', indexName,
      'ON', 'HASH',
      'PREFIX', '1', prefix,
      'SCHEMA',
      'text', 'TEXT',
      'embedding', 'VECTOR', 'FLAT', '6',
      'TYPE', 'FLOAT32',
      'DIM', String(dim),
      'DISTANCE_METRIC', 'COSINE',
    ]);
  } catch (err) {
    if (!String(err).includes('Index already exists')) throw err;
  }
}



// Redis stores a vector as raw bytes: 4 bytes per number.
export function toBuffer(vector: number[]): Buffer {
  return Buffer.from(new Float32Array(vector).buffer);
}

// Stores one question and its vector as a hash under `key`.
export async function addDocument(
  client: RedisClient,
  key: string,
  text: string,
  vector: number[],
): Promise<void> {
  await client.hSet(key, { text, embedding: toBuffer(vector) });
}



export type SearchHit = { key: string; text: string; similarity: number };

// Finds the k stored questions closest in meaning to `vector`.

// The shape of the reply we saw printed in the terminal.
type RawSearchReply = {
  total_results: number;
  results: { id: string; extra_attributes: Record<string, string> }[];
};

// Finds the k stored questions closest in meaning to `vector`.
export async function searchNearest(
  client: RedisClient,
  indexName: string,
  vector: number[],
  k = 1,
): Promise<SearchHit[]> {
  const reply = (await client.sendCommand([
    'FT.SEARCH', indexName,
    `*=>[KNN ${k} @embedding $vec AS dist]`,
    'PARAMS', '2', 'vec', toBuffer(vector),
    'SORTBY', 'dist',
    'RETURN', '2', 'text', 'dist',
    'DIALECT', '2',
  ])) as unknown as RawSearchReply;

  return reply.results.map((row) => ({
    key: row.id,
    text: String(row.extra_attributes.text),
    similarity: 1 - Number(row.extra_attributes.dist),
  }));
}
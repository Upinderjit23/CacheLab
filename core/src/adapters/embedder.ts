import { pipeline } from '@huggingface/transformers';

const MODEL = 'Xenova/all-MiniLM-L6-v2';

// The model loads once, the first time it is needed, then is reused.
let extractor: any = null;

export async function embed(texts: string[]): Promise<number[][]> {
  if (!extractor) {
    extractor = await pipeline('feature-extraction', MODEL);
  }
  const output = await extractor(texts, { pooling: 'mean', normalize: true });
  return output.tolist() as number[][];
}
import { shouldBlock } from './guardrails.js';

export type Candidate = { key: string; text: string; similarity: number };

export type Decision =
  | { hit: true; match: Candidate; reason: 'similar' }
  | {
      hit: false;
      reason: 'empty' | 'below-threshold' | 'guardrail';
      nearest?: Candidate;
    };

export const DEFAULT_THRESHOLD = 0.93;

export function decide(
  query: string,
  hits: Candidate[],
  threshold = DEFAULT_THRESHOLD,
): Decision {
  if (hits.length === 0) return { hit: false, reason: 'empty' };
  const best = hits[0];
  if (best.similarity < threshold) {
    return { hit: false, reason: 'below-threshold', nearest: best };
  }
  if (shouldBlock(query, best.text)) {
    return { hit: false, reason: 'guardrail', nearest: best };
  }
  return { hit: true, match: best, reason: 'similar' };
}
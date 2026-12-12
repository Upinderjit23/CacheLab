export type Scored = { score: number; same: boolean };

export type Counts = {
  falseHits: number;
  falseMisses: number;
  correctHits: number;
  correctMisses: number;
};

export function countAt(items: Scored[], threshold: number): Counts {
  const counts: Counts = {
    falseHits: 0,
    falseMisses: 0,
    correctHits: 0,
    correctMisses: 0,
  };
  for (const item of items) {
    const hit = item.score >= threshold;
    if (hit && item.same) counts.correctHits++;
    else if (hit && !item.same) counts.falseHits++;
    else if (!hit && item.same) counts.falseMisses++;
    else counts.correctMisses++;
  }
  return counts;
}


// Wilson upper bound: with ~95% confidence (one-sided), the true rate
// is no higher than this. k = mistakes seen, n = number of trials.
export function upperBound(k: number, n: number, z = 1.645): number {
  if (n === 0) return 1;
  const p = k / n;
  const z2 = z * z;
  const centre = p + z2 / (2 * n);
  const spread = z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n));
  return (centre + spread) / (1 + z2 / n);
}
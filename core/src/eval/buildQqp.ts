import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

type Row = { text1: string; text2: string; label: number; idx: number };

export type QqpPair = { idx: number; a: string; b: string; same: boolean };

const file = process.argv[2] ?? 'core/data/qqp.json';
const total = 363846;
const blockSize = 100;
const requests = 40;
const maxRetries = 5;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const byIdx = new Map<number, QqpPair>();
if (existsSync(file)) {
  for (const p of JSON.parse(readFileSync(file, 'utf8')) as QqpPair[]) {
    byIdx.set(p.idx, p);
  }
}
console.log('starting with', byIdx.size, 'saved pairs');

function save() {
  mkdirSync('core/data', { recursive: true });
  writeFileSync(file, JSON.stringify([...byIdx.values()]));
}

let failed = 0;

for (let n = 0; n < requests; n++) {
  const offset = Math.floor(Math.random() * (total - blockSize));
  const url =
    'https://datasets-server.huggingface.co/rows' +
    '?dataset=SetFit/qqp&config=default&split=train' +
    `&offset=${offset}&length=${blockSize}`;

  let data: { rows: { row: Row }[] } | null = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const res = await fetch(url);
    if (res.ok) {
      data = await res.json();
      break;
    }
    if (res.status !== 429) {
      console.error(`request ${n + 1} failed:`, res.status, await res.text());
      break;
    }
    const wait = 5000 * 2 ** attempt;
    console.log(`request ${n + 1}: 429, waiting ${wait / 1000}s (attempt ${attempt + 1})`);
    await sleep(wait);
  }

  if (!data) {
    failed++;
    continue;
  }
  for (const r of data.rows) {
    const row = r.row;
    byIdx.set(row.idx, {
      idx: row.idx,
      a: row.text1,
      b: row.text2,
      same: row.label === 1,
    });
  }
  console.log(`request ${n + 1}/${requests} done, ${byIdx.size} pairs so far`);
  if ((n + 1) % 10 === 0) save();
  await sleep(2000);
}

save();

const all = [...byIdx.values()];
const same = all.filter((p) => p.same).length;
console.log('saved pairs:', all.length);
console.log('requests that never worked:', failed);
console.log('SAME (duplicate):', same, ' DIFF (not duplicate):', all.length - same);
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

type Row = {
  dataset_name: string;
  id: number;
  emb_gte: string;
  response_llama_3_8b: string;
  prompt: string;
};

export type Item = {
  id: number;
  source: string;
  label: string;
  prompt: string;
  emb: number[];
};

const file = 'core/data/sample.json';
const total = 45000;
const blockSize = 20;
const requests = 100;
const maxRetries = 5;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const byId = new Map<number, Item>();
if (existsSync(file)) {
  for (const item of JSON.parse(readFileSync(file, 'utf8')) as Item[]) {
    byId.set(item.id, item);
  }
}
console.log('starting with', byId.size, 'saved rows');

function save() {
  mkdirSync('core/data', { recursive: true });
  writeFileSync(file, JSON.stringify([...byId.values()]));
}

let failed = 0;

for (let n = 0; n < requests; n++) {
  const offset = Math.floor(Math.random() * (total - blockSize));
  const url =
    'https://datasets-server.huggingface.co/rows' +
    '?dataset=vCache/SemBenchmarkClassificationSorted' +
    `&config=default&split=train&offset=${offset}&length=${blockSize}`;

  let data: { rows: { row: Row }[] } | null = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const res = await fetch(url);
    if (res.ok) {
      data = await res.json();
      break;
    }
    if (res.status !== 429) {
      console.error(`request ${n + 1} failed:`, res.status);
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
    byId.set(row.id, {
      id: row.id,
      source: row.dataset_name,
      label: row.response_llama_3_8b,
      prompt: row.prompt.slice(0, 500),
      emb: (JSON.parse(row.emb_gte) as number[]).map((x) => Math.round(x * 1e5) / 1e5),
    });
  }
  console.log(`request ${n + 1}/${requests} done, ${byId.size} rows so far`);
  if ((n + 1) % 10 === 0) save();
  await sleep(2000);
}

save();

const labelCounts = new Map<string, number>();
const sources = new Map<string, number>();
for (const i of byId.values()) {
  labelCounts.set(i.label, (labelCounts.get(i.label) ?? 0) + 1);
  sources.set(i.source, (sources.get(i.source) ?? 0) + 1);
}
console.log('saved rows:', byId.size);
console.log('requests that never worked:', failed);
console.log('distinct labels:', labelCounts.size);
console.log('label counts:', [...labelCounts.entries()]);
console.log('rows per source:', [...sources.entries()]);
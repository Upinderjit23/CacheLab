type Row = {
  dataset_name: string;
  id: number;
  emb_gte: string;
  response_llama_3_8b: string;
  prompt: string;
};

const offset = 20000;
const url =
  'https://datasets-server.huggingface.co/rows' +
  '?dataset=vCache/SemBenchmarkClassificationSorted' +
  `&config=default&split=train&offset=${offset}&length=100`;

const res = await fetch(url);
if (!res.ok) {
  console.error('HTTP error', res.status, await res.text());
  process.exit(1);
}

const data = await res.json();
const rows: Row[] = data.rows.map((r: { row: Row }) => r.row);

const answers = new Map<string, number>();
for (const r of rows) {
  answers.set(r.response_llama_3_8b, (answers.get(r.response_llama_3_8b) ?? 0) + 1);
}

const lengths = rows.map((r) => r.prompt.length);
console.log('rows:', rows.length);
console.log('sources:', [...new Set(rows.map((r) => r.dataset_name))]);
console.log('answers:', [...answers.entries()]);
console.log('prompt length min/max:', Math.min(...lengths), Math.max(...lengths));
console.log('embedding size:', JSON.parse(rows[0].emb_gte).length);
console.log('sample prompt:', rows[0].prompt.slice(0, 150));
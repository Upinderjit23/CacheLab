const url =
  'https://datasets-server.huggingface.co/rows' +
  '?dataset=vCache/SemBenchmarkClassificationSorted' +
  '&config=default&split=train&offset=0&length=3';

const res = await fetch(url);
if (!res.ok) {
  console.error('HTTP error', res.status, await res.text());
  process.exit(1);
}

const data = await res.json();
console.log('total rows:', data.num_rows_total);
for (const r of data.rows) {
  console.log(JSON.stringify(r.row).slice(0, 300));
}
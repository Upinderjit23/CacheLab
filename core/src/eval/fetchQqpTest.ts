const base = 'https://datasets-server.huggingface.co';
const name = 'SetFit/qqp';

const splitsRes = await fetch(`${base}/splits?dataset=${name}`);
if (!splitsRes.ok) {
  console.error('splits error', splitsRes.status, await splitsRes.text());
  process.exit(1);
}
const splits = await splitsRes.json();
console.log('splits:', JSON.stringify(splits.splits));

const train = splits.splits.find((s: { split: string }) => s.split === 'train');
if (!train) {
  console.error('no train split found');
  process.exit(1);
}

const url =
  `${base}/rows?dataset=${name}&config=${train.config}` +
  '&split=train&offset=0&length=3';
const res = await fetch(url);
if (!res.ok) {
  console.error('rows error', res.status, await res.text());
  process.exit(1);
}
const data = await res.json();
console.log('total rows:', data.num_rows_total);
for (const r of data.rows) {
  console.log(JSON.stringify(r.row));
}
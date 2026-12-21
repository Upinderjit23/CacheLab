import { decide } from './decide.js';

const stored = (text: string, similarity: number) => [{ key: 'k1', text, similarity }];

const cases: [string, string, ReturnType<typeof decide>][] = [
  ['empty store', 'anything', decide('anything', [])],
  [
    'duplicate',
    'high score, same details',
    decide('How do I lose weight?', stored('How can I reduce weight?', 0.95)),
  ],
  [
    'different number',
    'high score, different rank',
    decide(
      'I got 4400 rank. Which NIFT campus can I get?',
      stored('I got 2570 rank. Which NIFT campus can I get?', 0.97),
    ),
  ],
  [
    'low score',
    'below the threshold',
    decide('Is the movie good?', stored('What time does it start?', 0.8)),
  ],
];

for (const [name, note, d] of cases) {
  console.log(`${name.padEnd(17)} (${note}): hit=${d.hit} reason=${d.reason}`);
}
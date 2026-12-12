import { embed } from './embedder.js';

const sentences = ['How do I reset my password?', 'I forgot my password'];
const vectors = await embed(sentences);

console.log('how many vectors:', vectors.length);
console.log('numbers in each vector:', vectors[0].length);
console.log('first 5 numbers of vector 1:', vectors[0].slice(0, 5));
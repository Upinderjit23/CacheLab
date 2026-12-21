function numbersIn(text: string): string {
  const found = text.match(/\d+(?:\.\d+)?/g) ?? [];
  return [...found].sort().join(',');
}

function namesIn(text: string): string {
  const words = text.match(/[A-Za-z][A-Za-z'-]*/g) ?? [];
  const names = words
    .slice(1)
    .filter((w) => /^[A-Z]/.test(w) && w !== 'I' && !w.startsWith("I'"))
    .map((w) => w.toLowerCase());
  return [...new Set(names)].sort().join(',');
}

export function numbersDiffer(a: string, b: string): boolean {
  return numbersIn(a) !== numbersIn(b);
}

export function namesDiffer(a: string, b: string): boolean {
  return namesIn(a) !== namesIn(b);
}

export function shouldBlock(a: string, b: string): boolean {
  return numbersDiffer(a, b);
}

function numberList(text: string): string[] {
  const cleaned = text
    .replace(/(\d),(?=\d{3}\b)/g, '$1')
    .replace(/(\d+(?:\.\d+)?)\s?[kK]\b/g, (_, n: string) => String(Number(n) * 1000));
  return cleaned.match(/\d+(?:\.\d+)?/g) ?? [];
}

export function numbersConflict(a: string, b: string): boolean {
  const x = numberList(a);
  const y = numberList(b);
  if (x.length === 0 || y.length === 0) return false;
  const inY = new Set(y);
  const inX = new Set(x);
  const xFitsInY = x.every((n) => inY.has(n));
  const yFitsInX = y.every((n) => inX.has(n));
  return !(xFitsInY || yFitsInX);
}
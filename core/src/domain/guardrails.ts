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
  return numbersDiffer(a, b) || namesDiffer(a, b);
}
import { letterLabels } from '../data/alphabet';
export interface Token { text: string; kind: 'letter' | 'space' | 'unsupported' }
const pairs = new Set(['CH', 'CZ', 'RZ', 'SZ']);
export function tokenize(text: string, splitDigraphs = false): Token[] {
  const chars = [...text.normalize('NFC').toLocaleUpperCase('pl-PL')];
  const tokens: Token[] = [];
  for (let i = 0; i < chars.length; i++) {
    const pair = chars[i] + (chars[i+1] ?? '');
    if (!splitDigraphs && pairs.has(pair)) { tokens.push({ text: pair, kind: 'letter' }); i++; }
    else if (/\s/u.test(chars[i])) tokens.push({ text: ' ', kind: 'space' });
    else tokens.push({ text: chars[i], kind: letterLabels.includes(chars[i]) ? 'letter' : 'unsupported' });
  }
  return tokens;
}

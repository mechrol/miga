import { describe, expect, it } from 'vitest';
import { tokenize } from './tokenizer';
describe('Polski tokenizer', () => {
  it('nadaje dwuznakom pierwszeństwo', () => expect(tokenize('ch cz rz sz').filter(t => t.kind === 'letter').map(t => t.text)).toEqual(['CH','CZ','RZ','SZ']));
  it('umożliwia rozbicie niejednoznacznego marznąć', () => { expect(tokenize('marznąć').map(t => t.text)).toEqual(['M','A','RZ','N','Ą','Ć']); expect(tokenize('marznąć',true).map(t => t.text)).toEqual(['M','A','R','Z','N','Ą','Ć']); });
  it('zachowuje polskie znaki bez względu na wielkość', () => expect(tokenize('ąćęłńóśźż').every(t => t.kind === 'letter')).toBe(true));
  it('normalizuje znaki złożone Unicode', () => expect(tokenize('a\u0328')[0].text).toBe('Ą'));
  it('oznacza Q V X cyfry interpunkcję i emoji jako nieobsługiwane', () => expect(tokenize('qvx1!🙂').every(t => t.kind === 'unsupported')).toBe(true));
  it('obsługuje odstępy i pusty tekst', () => { expect(tokenize('a\nb')[1]).toEqual({ text: ' ',kind:'space' }); expect(tokenize('')).toEqual([]); });
});

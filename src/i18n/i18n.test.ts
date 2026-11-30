import { describe, expect, it } from 'vitest';
import { en } from './en';
import { pl } from './pl';
import { translate } from './messages';
import { localizeKnown } from './known';
import { readLanguage } from './index';

// Labels that are legitimately identical in both languages: the Polish alphabet
// letters/markers and the proper names or technical abbreviations.
const sameInBothLanguages = new Set<string>([
  'miga', 'MediaPipe', 'PJM', 'SJM', 'JSON', 'LLM', 'API', 'CPU', 'GPU', 'k-NN', 'Leave-one-out', 'leave-one-out', 'localStorage',
  'Alfabet palcowy ≠ PJM', '↗', '×', '♫', '—', '01 / lokalna', 'Agent:',
]);

describe('i18n dictionaries', () => {
  it('default language is Polish when nothing is stored (no localStorage in node)', () => {
    expect(readLanguage()).toBe('pl');
  });

  it('translates with placeholders in both languages', () => {
    expect(translate('pl', 'letterAccepted', { v0: 'A' })).toBe('Zatwierdzono literę A');
    expect(translate('en', 'letterAccepted', { v0: 'A' })).toBe('Letter A accepted');
  });

  it('every English value that equals Polish is an explicit exception', () => {
    const untranslated = Object.keys(pl).filter(key => en[key as keyof typeof en] === pl[key as keyof typeof pl]);
    const unexpected = untranslated.filter(key => !sameInBothLanguages.has(pl[key as keyof typeof pl]));
    expect(unexpected).toEqual([]);
  });

  it('English never claims sign-language translation or expert approval', () => {
    const all = Object.values(en).join(' ').toLowerCase();
    expect(all).not.toMatch(/\basl\b|\bbsl\b/);
    expect(all).not.toContain('translates sign language');
    expect(all).toContain('not a translator of any sign language');
  });
});

describe('localizeKnown', () => {
  it('keeps Polish text unchanged', () => {
    expect(localizeKnown('Brak dłoni', 'pl')).toBe('Brak dłoni');
  });

  it('maps agent and camera messages to English', () => {
    expect(localizeKnown('Brak dłoni', 'en')).toBe('No hand');
    expect(localizeKnown('Poza zakresem kalibracji', 'en')).toBe('Outside calibration range');
    expect(localizeKnown('Gotowy · GPU', 'en')).toBe('Ready · GPU');
    expect(localizeKnown('Gotowy · CPU (tryb zapasowy)', 'en')).toBe('Ready · CPU (fallback)');
  });

  it('translates dynamic decision messages with their values', () => {
    expect(localizeKnown('Zatwierdzono A: pewność 0,86, 12 klatek', 'en')).toBe('Accepted A: confidence 0.86, 12 frames');
    expect(localizeKnown('Odrzucono: za mała pewność', 'en')).toBe('Rejected: confidence too low');
    expect(localizeKnown('Ć wymaga ruchu; sam kształt nie wystarcza', 'en')).toBe('Ć requires motion; shape alone is not enough');
  });

  it('returns unknown text unchanged instead of guessing', () => {
    expect(localizeKnown('Nieznany komunikat testowy', 'en')).toBe('Nieznany komunikat testowy');
  });
});

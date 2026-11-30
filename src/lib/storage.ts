import { letterLabels } from '../data/alphabet';
import type { Calibration } from './types';
export const STORAGE_KEY = 'miga.kalibracja.v1';
export const emptyCalibration = (): Calibration => ({ version: 1, hand: 'right', samples: [] });
export function parseCalibration(text: string): Calibration {
  if (text.length > 12_000_000) throw new Error('Plik jest za duży (maks. 12 MB).');
  let value: unknown;
  try { value = JSON.parse(text); } catch { throw new Error('Niepoprawny JSON.'); }
  if (!value || typeof value !== 'object') throw new Error('Brak obiektu kalibracji.');
  const data = value as Record<string, unknown>;
  if (data.version !== 1) throw new Error('Nieobsługiwana wersja. Wymagana wersja 1.');
  if (data.hand !== 'right' && data.hand !== 'left') throw new Error('Niepoprawna ręka dominująca.');
  if (!Array.isArray(data.samples) || data.samples.length > 3000) throw new Error('Niepoprawne próbki (maks. 3000).');
  for (const item of data.samples) {
    if (!item || typeof item !== 'object') throw new Error('Niepoprawna próbka.');
    const s = item as Record<string, unknown>;
    if (typeof s.letter !== 'string' || !letterLabels.includes(s.letter)) throw new Error('Nieobsługiwana litera w próbkach.');
    if (!Array.isArray(s.vector) || s.vector.length !== 63 || !s.vector.every(n => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= 100)) throw new Error('Wektor musi mieć 63 skończone wartości (zakres ±100).');
    if (typeof s.session !== 'string' || !s.session.length || s.session.length > 100 || typeof s.at !== 'number' || !Number.isFinite(s.at) || s.at < 0) throw new Error('Niepoprawne metadane próbki.');
    if (Math.hypot(...s.vector.slice(0,3)) > 0.00001 || Math.abs(Math.hypot(...s.vector.slice(27,30))-1) > 0.001) throw new Error('Próbki nie są znormalizowane (nadgarstek / MCP).');
  }
  // Rekonstrukcja usuwa obce pola; import nigdy nie jest scalany z konfiguracją obiektu.
  return { version: 1, hand: data.hand, samples: data.samples.map(s => ({ letter: s.letter, vector: [...s.vector], session: s.session, at: s.at })) };
}

import type { Letter } from '../data/alphabet';
import type { Prediction, Sample } from './types';
// Wyłącznie syntetyczne dane testowe; nigdy nie są ładowane do aplikacji.
export function vector(x = 0): number[] { const v = Array<number>(63).fill(0); v[28] = 1; v[3] = x; return v; }
export function sample(letter: Letter, x = 0): Sample { return { letter, vector: vector(x), session: 'test', at: 1 }; }
export function prediction(letter: Letter = 'A', confidence = 0.9): Prediction { return { letter, confidence, candidates: [{ letter, confidence }, { letter: letter === 'A' ? 'B' : 'A', confidence: 1-confidence }], nearest: 0, threshold: 0.12, reason: 'Test' }; }

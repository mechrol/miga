import type { Letter } from '../data/alphabet';
import type { Prediction, Sample } from './types';

export const unknown = (reason: string): Prediction => ({ letter: null, confidence: 0, candidates: [], nearest: Infinity, threshold: 0, reason });
export function distance(a: readonly number[], b: readonly number[]): number {
  if (a.length !== 63 || b.length !== 63) throw new Error('Wektor dłoni musi mieć 63 wartości.');
  return Math.sqrt(a.reduce((sum, v, i) => sum + (v-b[i])**2, 0) / a.length);
}

// Lokalny promień klasy z rozrzutu najbliższych próbek tej samej litery.
// Minimum chroni przed zerowym promieniem przy niemal identycznych klatkach.
export function fitThresholds(samples: readonly Sample[]): Partial<Record<Letter, number>> {
  const thresholds: Partial<Record<Letter, number>> = {};
  const labels = new Set(samples.map(s => s.letter));
  for (const letter of labels) {
    const group = samples.filter(s => s.letter === letter);
    const nearest = group.map((s, i) => Math.min(...group.filter((_, j) => i !== j).map(t => distance(s.vector, t.vector)))).filter(Number.isFinite).sort((a,b) => a-b);
    thresholds[letter] = nearest.length ? Math.max(0.12, nearest[Math.floor((nearest.length-1)*0.95)]*2.5) : 0.18;
  }
  return thresholds;
}

export function classify(vector: number[], samples: readonly Sample[], thresholds = fitThresholds(samples), k = 5): Prediction {
  if (!samples.length) return unknown('Brak kalibracji');
  const neighbors = samples.map(s => ({ letter: s.letter, d: distance(vector, s.vector) })).sort((a,b) => a.d-b.d).slice(0, k);
  const votes = new Map<Letter, number>();
  for (const n of neighbors) votes.set(n.letter, (votes.get(n.letter) ?? 0) + 1 / (n.d+0.0001)**2);
  const total = [...votes.values()].reduce((a,b) => a+b, 0);
  const candidates = [...votes].map(([letter, vote]) => ({ letter, confidence: vote/total })).sort((a,b) => b.confidence-a.confidence);
  const winner = candidates[0];
  const nearest = neighbors[0].d;
  const threshold = thresholds[neighbors[0].letter] ?? 0.18;
  if (nearest > threshold) return { ...unknown('Poza zakresem kalibracji'), candidates: candidates.slice(0,3), nearest, threshold };
  return { letter: winner.letter, confidence: winner.confidence, candidates: candidates.slice(0,3), nearest, threshold, reason: 'Kształt w zakresie kalibracji' };
}

export function smoothPredictions(history: readonly Prediction[], window = 5): Prediction {
  const current = history.at(-1);
  if (!current) return unknown('Brak dłoni');
  // Odrzucenie ma pierwszeństwo: historia nie może przywrócić nieznanego kształtu.
  if (!current.letter) return current;
  const valid = history.slice(-window).filter(p => p.letter !== null);
  const votes = new Map<Letter, number>();
  valid.forEach(p => p.candidates.forEach(c => votes.set(c.letter, (votes.get(c.letter) ?? 0) + c.confidence / valid.length)));
  const candidates = [...votes].map(([letter, confidence]) => ({ letter, confidence })).sort((a,b) => b.confidence-a.confidence).slice(0,3);
  return { ...current, candidates, letter: candidates[0]?.letter ?? null, confidence: candidates[0]?.confidence ?? 0 };
}

export function evaluate(samples: readonly Sample[]) {
  const rows = [...new Set(samples.map(s => s.letter))].map(letter => ({ letter, total: 0, correct: 0, confusions: {} as Record<string, number> }));
  const globalThresholds = fitThresholds(samples);
  samples.forEach((sample, i) => {
    const others = samples.filter((_, j) => i !== j);
    // Tylko promień klasy usuniętej próbki wymaga ponownego dopasowania.
    const thresholds = { ...globalThresholds, ...fitThresholds(others.filter(s => s.letter === sample.letter)) };
    const predicted = classify(sample.vector, others, thresholds).letter;
    const row = rows.find(r => r.letter === sample.letter)!;
    row.total++;
    if (predicted === sample.letter) row.correct++;
    else { const key = predicted ?? 'nieznany'; row.confusions[key] = (row.confusions[key] ?? 0) + 1; }
  });
  return rows;
}

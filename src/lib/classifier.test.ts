import { describe, expect, it } from 'vitest';
import { classify, distance, evaluate, fitThresholds, smoothPredictions, unknown } from './classifier';
import { prediction, sample, vector } from './test-fixtures';

describe('k-NN i odrzucenie', () => {
  it('nie zgaduje bez próbek', () => expect(classify(vector(),[]).letter).toBeNull());
  it('waży odległość, nie samą liczbę głosów', () => {
    const p = classify(vector(),[sample('A',0.001), ...Array.from({ length: 4 },()=> sample('B',0.7))]);
    expect(p.letter).toBe('A'); expect(p.confidence).toBeGreaterThan(0.99);
  });
  it('używa domyślnie pięciu najbliższych i zwraca top-3', () => {
    const p = classify(vector(),[sample('A',0.01),sample('B',0.02),sample('C',0.03),sample('E',0.04),sample('I',0.05), ...Array.from({ length: 20 },()=>sample('Y',0.06))]);
    expect(p.letter).toBe('A'); expect(p.candidates).toHaveLength(3); expect(p.candidates.some(c => c.letter === 'Y')).toBe(false);
  });
  it('odrzuca daleki kształt mimo jednomyślnych głosów', () => { const p = classify(vector(8),[sample('A'),sample('A',0.01)]); expect(p.letter).toBeNull(); expect(p.reason).toContain('Poza'); expect(p.nearest).toBeGreaterThan(p.threshold); });
  it('promień zwiększa się wraz z rozrzutem kalibracji', () => { expect(fitThresholds([sample('A'),sample('A',2)]).A).toBeGreaterThan(fitThresholds([sample('A'),sample('A',0.01)]).A!); });
  it('radzi sobie z jedną próbką i dokładnym trafieniem', () => { const p = classify(vector(),[sample('A')]); expect(p.letter).toBe('A'); expect(p.confidence).toBe(1); });
  it('sprawdza wymiary wektora', () => expect(() => distance([],[])).toThrow('63'));
  it('odległość identycznych wektorów wynosi zero', () => expect(distance(vector(),vector())).toBe(0));
});
describe('Wygładzanie', () => {
  it('uśrednia głosy z ostatnich klatek', () => { const p = smoothPredictions([prediction('A'),prediction('A'),prediction('B')]); expect(p.letter).toBe('A'); expect(p.confidence).toBeCloseTo(1.9/3); });
  it('nie przywraca odrzuconego wyniku z historii', () => expect(smoothPredictions([prediction(),unknown('Poza zakresem')]).letter).toBeNull());
  it('nie tworzy predykcji z pustej historii', () => expect(smoothPredictions([]).letter).toBeNull());
});
describe('Leave-one-out', () => {
  it('nie ocenia próbki na niej samej', () => { const result = evaluate([sample('A')]); expect(result[0].correct).toBe(0); expect(result[0].confusions.nieznany).toBe(1); });
  it('podaje wyniki per litera i pomyłki', () => { const result = evaluate([sample('A'),sample('A',0.01),sample('B',5),sample('B',5.01)]); expect(result).toHaveLength(2); expect(result.every(r => r.correct === 2 && r.total === 2)).toBe(true); });
});

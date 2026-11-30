import { describe, expect, it } from 'vitest';
import { emptyCalibration, parseCalibration } from './storage';
import { sample } from './test-fixtures';
const valid = () => ({ version:1,hand:'right',samples:[sample('A')] });
describe('Walidacja wersjonowanego importu', () => {
  it('przyjmuje prawidłowy eksport i pusty zbiór', () => { expect(parseCalibration(JSON.stringify(valid())).samples).toHaveLength(1); expect(parseCalibration(JSON.stringify(emptyCalibration())).samples).toEqual([]); });
  it('odrzuca uszkodzony JSON i pustą wartość', () => { expect(() => parseCalibration('{')).toThrow('JSON'); expect(() => parseCalibration('null')).toThrow(); });
  it('wymaga wersji 1', () => expect(() => parseCalibration(JSON.stringify({ ...valid(),version:2 }))).toThrow('wersja'));
  it('sprawdza dominującą rękę', () => expect(() => parseCalibration(JSON.stringify({ ...valid(),hand:'both' }))).toThrow('ręka'));
  it('odrzuca litery poza tablicą', () => { const data = valid(); Object.assign(data.samples[0],{ letter:'Q' }); expect(() => parseCalibration(JSON.stringify(data))).toThrow('litera'); });
  it('wymaga 63 wartości', () => { const data=valid(); data.samples[0].vector=[]; expect(() => parseCalibration(JSON.stringify(data))).toThrow('63'); });
  it('odrzuca nieskończone i nadmierne współrzędne', () => { for(const n of [Infinity,NaN,101]) { const data=valid(); data.samples[0].vector[3]=n; expect(() => parseCalibration(JSON.stringify(data))).toThrow('63'); } });
  it('wymaga normalizacji nadgarstka i MCP', () => { for(const index of [0,28]) { const data=valid(); data.samples[0].vector[index]=3; expect(() => parseCalibration(JSON.stringify(data))).toThrow('znormalizowane'); } });
  it('sprawdza metadane próbek', () => { const data=valid(); data.samples[0].at=-1; expect(() => parseCalibration(JSON.stringify(data))).toThrow('metadane'); });
  it('ogranicza liczbę próbek i rozmiar pliku', () => { expect(() => parseCalibration(JSON.stringify({ ...valid(),samples:Array(3001).fill(sample('A')) }))).toThrow('3000'); expect(() => parseCalibration(' '.repeat(12_000_001))).toThrow('duży'); });
  it('usuwa obce pola i nie mutuje prototypu', () => { const parsed=parseCalibration(JSON.stringify({ ...valid(),extra:'nieprzenoszone' })); expect(Object.hasOwn(parsed,'extra')).toBe(false); expect(Object.getPrototypeOf(parsed)).toBe(Object.prototype); });
});

import { describe, expect, it } from 'vitest';
import { normalize } from './normalize';
import type { Point } from './types';
const points: Point[] = Array.from({ length: 21 }, (_, i) => ({ x: 0.3+i*0.01, y: 0.7-i*0.02, z: i*0.003 }));
describe('Normalizacja 21 punktów', () => {
  it('przenosi nadgarstek do zera i MCP do odległości 1', () => { const v = normalize(points, 'right'); expect(v.slice(0,3)).toEqual([0,0,0]); expect(Math.hypot(...v.slice(27,30))).toBeCloseTo(1); });
  it('jest niezmiennicza względem przesunięcia i skali', () => {
    const changed = points.map(p => ({ x: p.x*3+2, y: p.y*3-4, z: p.z*3+1 }));
    normalize(changed,'right').forEach((v,i) => expect(v).toBeCloseTo(normalize(points,'right')[i], 10));
  });
  it('odbija tylko oś x lewej dłoni', () => {
    const right = normalize(points, 'right'); const left = normalize(points, 'left');
    right.forEach((v,i) => expect(left[i]).toBeCloseTo(i%3 === 0 ? -v : v));
  });
  it('sprowadza lustrzane ręce do tej samej reprezentacji', () => { const flipped = points.map(p => ({ ...p, x: 1-p.x })); normalize(flipped,'left').forEach((v,i) => expect(v).toBeCloseTo(normalize(points,'right')[i])); });
  it('odrzuca złą liczbę punktów', () => expect(() => normalize(points.slice(1),'right')).toThrow('21'));
  it('odrzuca NaN', () => expect(() => normalize(points.map((p,i) => i ? p : { ...p,x: NaN }),'right')).toThrow());
  it('odrzuca zerową skalę', () => expect(() => normalize(Array(21).fill(points[0]),'right')).toThrow('zdegenerowane'));
});

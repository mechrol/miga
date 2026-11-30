import type { Hand, Point } from './types';

export function normalize(points: readonly Point[], hand: Hand): number[] {
  if (points.length !== 21 || points.some(p => ![p.x, p.y, p.z].every(Number.isFinite))) {
    throw new Error('Potrzeba 21 poprawnych punktów dłoni.');
  }
  const wrist = points[0];
  const mcp = points[9];
  const scale = Math.hypot(mcp.x-wrist.x, mcp.y-wrist.y, mcp.z-wrist.z);
  if (scale < 0.00001) throw new Error('Dłoń jest zbyt mała lub punkty są zdegenerowane.');
  return points.flatMap(p => [
    (p.x-wrist.x) / scale * (hand === 'left' ? -1 : 1),
    (p.y-wrist.y) / scale,
    (p.z-wrist.z) / scale,
  ]);
}

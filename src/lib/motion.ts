import type { Letter } from '../data/alphabet';
export interface WristFrame { x: number; y: number; at: number }
export type Direction = 'left' | 'right' | 'down' | 'up';
export function detectDirection(frames: readonly WristFrame[], mirrored = true): Direction | null {
  if (frames.length < 4) return null;
  const end = frames.at(-1)!;
  const recent = frames.filter(f => end.at-f.at <= 800);
  const start = recent[0];
  if (!start || end.at-start.at < 250) return null;
  const dx = (end.x-start.x) * (mirrored ? -1 : 1);
  const dy = end.y-start.y;
  const net = Math.hypot(dx, dy);
  const travel = recent.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x-recent[i].x, p.y-recent[i].y), 0);
  if (net < 0.1 || net / Math.max(travel, 0.0001) < 0.7) return null;
  if (Math.abs(dx) > Math.abs(dy)*1.8) return dx < 0 ? 'left' : 'right';
  if (Math.abs(dy) > Math.abs(dx)*1.8) return dy < 0 ? 'up' : 'down';
  return null;
}
export function motionLetter(base: Letter, direction: Direction | null): Letter | null {
  if (direction === 'down') return ({ C: 'Ć', N: 'Ń', O: 'Ó', S: 'Ś' } as Partial<Record<Letter, Letter>>)[base] ?? null;
  if (base === 'L' && direction === 'left') return 'Ł';
  if (base === 'B' && direction === 'right') return 'SZ';
  return null;
}

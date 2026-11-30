import type { Letter } from '../data/alphabet';
export type Hand = 'right' | 'left';
export interface Point { x: number; y: number; z: number }
export interface Sample { letter: Letter; vector: number[]; session: string; at: number }
export interface Calibration { version: 1; hand: Hand; samples: Sample[] }
export interface Candidate { letter: Letter; confidence: number }
export interface Prediction {
  letter: Letter | null; confidence: number; candidates: Candidate[];
  nearest: number; threshold: number; reason: string;
}

import type { Letter } from '../data/alphabet';
import type { Prediction } from './types';
export type AgentPhase = 'brak dłoni' | 'wykryto' | 'stabilizacja' | 'zatwierdzenie' | 'odrzucono';
export interface AgentState {
  phase: AgentPhase; candidate: Letter | null; frames: number; lockedShape: Letter | null;
  absentSince: number | null; spaced: boolean;
}
export const initialAgent = (): AgentState => ({ phase: 'brak dłoni', candidate: null, frames: 0, lockedShape: null, absentSince: null, spaced: false });
export interface AgentSettings { frames: number; confidence: number; margin: number; pauseMs: number }
export const defaultSettings: AgentSettings = { frames: 12, confidence: 0.75, margin: 0.2, pauseMs: 1500 };
export interface AgentInput { now: number; hand: boolean; prediction: Prediction; allowed: boolean; canSpace: boolean; shape?: Letter | null }
export function stepAgent(state: AgentState, input: AgentInput, settings: AgentSettings): { state: AgentState; append?: string; log?: string } {
  const next = { ...state };
  if (!input.hand) {
    next.phase = 'brak dłoni'; next.frames = 0; next.candidate = null; next.lockedShape = null;
    next.absentSince ??= input.now;
    if (!next.spaced && input.canSpace && input.now-next.absentSince >= settings.pauseMs) {
      next.spaced = true;
      return { state: next, append: ' ', log: 'Dodano spację po przerwie bez dłoni' };
    }
    return { state: next };
  }
  next.absentSince = null; next.spaced = false;
  const p = input.prediction;
  const shape = input.shape ?? p.letter;
  const reject = (reason: string) => {
    next.phase = 'odrzucono'; next.frames = 0; next.candidate = null;
    return { state: next, log: `Odrzucono: ${reason}` };
  };
  if (!p.letter) return reject(p.reason);
  if (p.confidence < settings.confidence) return reject('za mała pewność');
  if (p.confidence-(p.candidates[1]?.confidence ?? 0) < settings.margin) return reject('za mały margines nad drugim kandydatem');
  if (next.lockedShape && shape !== next.lockedShape) next.lockedShape = null;
  if (shape === next.lockedShape) { next.phase = 'zatwierdzenie'; return { state: next }; }
  if (!input.allowed) return reject(`${p.letter} wymaga ruchu; sam kształt nie wystarcza`);
  if (next.candidate !== p.letter) { next.candidate = p.letter; next.frames = 1; next.phase = 'wykryto'; }
  else { next.frames++; next.phase = 'stabilizacja'; }
  if (next.frames >= settings.frames) {
    next.phase = 'zatwierdzenie'; next.lockedShape = shape;
    return { state: next, append: p.letter, log: `Zatwierdzono ${p.letter}: pewność ${p.confidence.toFixed(2).replace('.', ',')}, ${next.frames} klatek` };
  }
  return { state: next };
}

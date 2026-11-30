import { describe, expect, it } from 'vitest';
import { defaultSettings, initialAgent, stepAgent, type AgentInput, type AgentState } from './agent';
import { prediction } from './test-fixtures';
import { unknown } from './classifier';
const settings = { ...defaultSettings, frames: 3 };
const input = (patch: Partial<AgentInput> = {}): AgentInput => ({ now: 0, hand: true, prediction: prediction(), allowed: true, canSpace: false, ...patch });
function settle(state = initialAgent(), patch: Partial<AgentInput> = {}) { let result = stepAgent(state,input(patch),settings); for(let i = 1;i<3;i++) result = stepAgent(result.state,input({ ...patch, now: i*100 }),settings); return result; }
describe('Jawna maszyna stanów', () => {
  it('przechodzi przez wykrycie, stabilizację i zatwierdzenie', () => {
    const a = stepAgent(initialAgent(), input(), settings); expect(a.state.phase).toBe('wykryto'); expect(a.append).toBeUndefined();
    const b = stepAgent(a.state,input(),settings); expect(b.state.phase).toBe('stabilizacja');
    const c = stepAgent(b.state,input(),settings); expect(c.state.phase).toBe('zatwierdzenie'); expect(c.append).toBe('A'); expect(c.log).toContain('3 klatek');
  });
  it('nie zatwierdza dwukrotnie trzymanej litery', () => { let state = settle().state; for(let i=0;i<30;i++) { const r = stepAgent(state,input(),settings); expect(r.append).toBeUndefined(); state=r.state; } });
  it('zmiana kształtu odblokowuje następną literę', () => expect(settle(settle().state,{ prediction: prediction('B') }).append).toBe('B'));
  it('zabranie dłoni pozwala powtórzyć tę samą literę', () => { const state = stepAgent(settle().state,input({ hand:false }),settings).state; expect(settle(state).append).toBe('A'); });
  it('dodaje dokładnie jedną spację po pauzie', () => {
    const state = stepAgent(settle().state,input({ hand:false, now:1000, canSpace:true }),settings).state;
    expect(stepAgent(state,input({ hand:false,now:2499,canSpace:true }),settings).append).toBeUndefined();
    const r = stepAgent(state,input({ hand:false,now:2500,canSpace:true }),settings); expect(r.append).toBe(' ');
    expect(stepAgent(r.state,input({ hand:false,now:8000,canSpace:true }),settings).append).toBeUndefined();
  });
  it('nie dodaje spacji do pustego bufora', () => { const state = stepAgent(initialAgent(),input({ hand:false }),settings).state; expect(stepAgent(state,input({ hand:false,now:10000 }),settings).append).toBeUndefined(); });
  it('odrzuca małą pewność i resetuje stabilizację', () => { const r = stepAgent(settle().state,input({ prediction: prediction('B',0.5) }),settings); expect(r.state.phase).toBe('odrzucono'); expect(r.state.frames).toBe(0); expect(r.append).toBeUndefined(); });
  it('wymaga odpowiedniego marginesu', () => { const r = stepAgent(initialAgent(),input({ prediction: prediction('A',0.55) }),{ ...settings, confidence:0.5 }); expect(r.log).toContain('margines'); });
  it('odrzuca nieznane punkty zamiast wymyślać literę', () => expect(stepAgent(initialAgent(),input({ prediction: unknown('Poza zakresem kalibracji') }),settings).log).toContain('Poza zakresem'));
  it('nie odblokowuje litery przez chwilowe odrzucenie', () => { const state = stepAgent(settle().state,input({ prediction: unknown('nieznany') }),settings).state; expect(settle(state).append).toBeUndefined(); });
  it('nie zatwierdza samego kształtu dynamicznego', () => { const r = settle(initialAgent(),{ prediction: prediction('Ć'), allowed:false }); expect(r.state.phase).toBe('odrzucono'); expect(r.append).toBeUndefined(); });
  it('eksperyment może zatwierdzić dynamiczny znak, blokując ponownie kształt bazowy', () => { const r = settle(initialAgent(),{ prediction:prediction('Ć'), shape:'C' }); expect(r.append).toBe('Ć'); const next = stepAgent(r.state,input({ prediction:prediction('C'),shape:'C' }),settings); expect(next.append).toBeUndefined(); });
  it('nie zlicza różnych liter jako jednej stabilizacji', () => { const a = stepAgent(initialAgent(),input(),settings).state; const b = stepAgent(a,input({ prediction:prediction('B') }),settings); expect(b.state.frames).toBe(1); expect(b.state.candidate).toBe('B'); });
  it('resetuje licznik przy utracie dłoni', () => { const state: AgentState = { ...initialAgent(),frames:2,candidate:'A',phase:'stabilizacja' }; expect(stepAgent(state,input({ hand:false }),settings).state.frames).toBe(0); });
});

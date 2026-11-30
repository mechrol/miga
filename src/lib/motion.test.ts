import { describe, expect, it } from 'vitest';
import { detectDirection, motionLetter } from './motion';
const frames = (dx:number,dy:number) => Array.from({ length:9 },(_,i)=>({ x:0.5+dx*i/8,y:0.4+dy*i/8,at:i*100 }));
describe('Kierunki w lustrzanym podglądzie', () => {
  it('wykrywa ruch w dół', () => expect(detectDirection(frames(0,0.2))).toBe('down'));
  it('odwraca kierunek poziomy kamery', () => { expect(detectDirection(frames(0.2,0))).toBe('left'); expect(detectDirection(frames(-0.2,0))).toBe('right'); });
  it('umożliwia niemirrored kierunek do testów', () => expect(detectDirection(frames(0.2,0),false)).toBe('right'));
  it('nie odwraca ruchu w górę', () => expect(detectDirection(frames(0,-0.2))).toBe('up'));
  it('ignoruje drgania, skos i zbyt krótki gest', () => { expect(detectDirection(frames(0.01,0))).toBeNull(); expect(detectDirection(frames(0.2,0.2))).toBeNull(); expect(detectDirection(frames(0.2,0).map(f => ({ ...f,at:f.at/10 })))).toBeNull(); });
  it('ignoruje trajektorię powrotną i stare klatki', () => { const path = frames(0.2,0); path[8]={ x:0.5,y:0.4,at:800 }; expect(detectDirection(path)).toBeNull(); expect(detectDirection([{ x:0,y:0,at:0 },...frames(0,0).map(f => ({ ...f,at:f.at+2000 }))])).toBeNull(); });
  it('mapuje wyłącznie sześć zadanych par', () => { expect(motionLetter('C','down')).toBe('Ć'); expect(motionLetter('N','down')).toBe('Ń'); expect(motionLetter('O','down')).toBe('Ó'); expect(motionLetter('S','down')).toBe('Ś'); expect(motionLetter('L','left')).toBe('Ł'); expect(motionLetter('B','right')).toBe('SZ'); expect(motionLetter('C','right')).toBeNull(); expect(motionLetter('A','down')).toBeNull(); expect(motionLetter('Z',null)).toBeNull(); });
});

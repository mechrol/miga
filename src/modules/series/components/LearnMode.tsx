import { useEffect, useRef, useState } from 'react';
import type { SeriesSign } from '../model';
import { learningSequence, nextLearningIndex } from '../filters';
import SignMedia from './SignMedia';

export default function LearnMode({ signs }: { signs: SeriesSign[] }) {
  const sequence = learningSequence(signs);
  const [index, setIndex] = useState(0);
  const sign = sequence[index];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [index]);
  if (!sign) return <p>Brak znaków do nauki.</p>;
  const next = () => setIndex(current => nextLearningIndex(current, sequence.length));
  return <section className="panel series-learn" aria-label="Tryb nauki">
    <label>Rozpocznij zestaw<select aria-label="Rozpocznij zestaw" value={sign.set} onChange={event => setIndex(sequence.findIndex(item => item.set === Number(event.target.value)))}>{[1, 2, 3, 4, 5, 6].map(set => <option key={set} value={set}>Zestaw {set}</option>)}</select></label>
    <p className="eyebrow">Zestaw {sign.set} / 6 · znak {(index % 6) + 1} / 6</p>
    <h2 ref={heading} tabIndex={-1}>{sign.letter} — {sign.keyword}</h2>
    <SignMedia sign={sign} onEnded={next} />
    {sign.reference_image.file && <img className="series-learn-reference" src={sign.reference_image.file} alt={`Referencja znaku ${sign.letter} z tablicy nauczyciela`} />}
    <p>{sign.motion.needs_review || sign.handshape_needs_review ? 'Materiał niezweryfikowany — wymaga potwierdzenia nauczyciela.' : 'Ćwicz według referencji; nie jest to pełny kurs PJM.'}</p>
    <div className="toolbar"><button disabled={index === 0} onClick={() => setIndex(current => current - 1)}>Poprzedni</button><button disabled={index === sequence.length - 1} onClick={next}>Następny</button><button onClick={() => setIndex(0)}>Od początku</button></div>
    <p role="status">{index === sequence.length - 1 ? 'Koniec szóstego zestawu.' : 'Po filmie przejdziesz dalej automatycznie. Bez filmu użyj przycisku Następny.'}</p>
  </section>;
}

import { useId } from 'react';
import type { SeriesSign } from '../model';
import { describeMotion } from '../motion';

export default function SignMedia({ sign, onEnded }: { sign: SeriesSign; onEnded?: () => void }) {
  const description = useId();
  return <div className="series-media">
    {sign.video.url ? <video key={sign.video.url} controls playsInline preload="metadata" aria-label={`Wideo znaku ${sign.letter}`} aria-describedby={description} onEnded={onEnded} src={sign.video.url} /> : <div className="series-placeholder">Brak pliku wideo</div>}
    <p id={description} className="series-motion"><strong>Alternatywa tekstowa ruchu: </strong>{describeMotion(sign)}</p>
  </div>;
}

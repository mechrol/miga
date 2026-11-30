import { useEffect, useRef, useState } from 'react';
import type { SeriesSign } from '../model';
import { generatePrompt } from '../prompt';
import SignMedia from './SignMedia';
import ProductionPanel from './ProductionPanel';

export default function SignDetail({ sign, previous, next, close, onSave }: { sign: SeriesSign; previous?: () => void; next?: () => void; close: () => void; onSave: (sign: SeriesSign) => boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [message, setMessage] = useState('');
  useEffect(() => { heading.current?.focus(); }, [sign.id]);
  let prompt = '';
  let promptError = '';
  try { prompt = generatePrompt(sign); } catch (error) { promptError = error instanceof Error ? error.message : 'Brak treści źródłowych.'; }
  return <section className="panel series-detail">
    <div className="toolbar"><button onClick={close}>← Wszystkie znaki</button><button disabled={!previous} onClick={previous}>Poprzedni znak</button><button disabled={!next} onClick={next}>Następny znak</button></div>
    <p className="eyebrow">Zestaw {sign.set} · znak {sign.order} / 36</p>
    <h2 tabIndex={-1} ref={heading}>{sign.letter} — {sign.keyword}</h2>
    <div className="series-detail-grid"><div>
      <SignMedia sign={sign} />
      <h3>Scena</h3><p>{sign.scene ?? 'Brak sceny z DOCX'}</p>
      <h3>Lektor</h3><p>{sign.voiceover_pl ? `„${sign.voiceover_pl}”` : 'Brak tekstu lektora z DOCX'}</p>
      <details><summary>Oryginalny opis dłoni z DOCX (nie jest instrukcją obowiązującą)</summary><p>{sign.docx_handshape_text ?? 'Brak dokumentu źródłowego'}</p></details>
    </div><figure className="series-reference">{sign.reference_image.file ? <img src={sign.reference_image.file} alt={`Wzór dłoni ${sign.letter} z tablicy nauczyciela, wraz z oznaczeniem ruchu`} /> : <p>Brak grafiki referencyjnej</p>}<figcaption>{sign.reference_image.attribution}</figcaption></figure></div>
    {sign.plate_note && <p className="notice warning"><strong>Uwaga z tablicy: </strong>{sign.plate_note}</p>}
    {(sign.motion.needs_review || sign.handshape_needs_review) && <p className="notice warning">Wymaga potwierdzenia nauczyciela: {sign.motion.needs_review ? 'ruch dłoni' : 'kształt dłoni'}. Prompt jest wyłącznie podglądem.</p>}
    <section aria-labelledby="prompt-title"><h3 id="prompt-title">Prompt — tekst, bez generowania filmu</h3>
      {promptError ? <p role="alert">{promptError}</p> : <><label>Podgląd promptu<textarea aria-label="Podgląd promptu" readOnly rows={10} value={prompt} /></label><button onClick={async () => { try { await navigator.clipboard.writeText(prompt); setMessage('Skopiowano prompt. Grafikę referencyjną dołącz osobno.'); } catch { setMessage('Nie udało się skopiować. Zaznacz tekst w polu i skopiuj ręcznie.'); } }}>Kopiuj prompt</button></>}
      <p role="status">{message}</p>
    </section>
    <ProductionPanel key={sign.id} sign={sign} onSave={onSave} />
  </section>;
}

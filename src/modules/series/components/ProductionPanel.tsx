import { useState } from 'react';
import { nonempty, statuses, validVideoUrl, type SeriesSign, type VideoStatus } from '../model';
import { nextStatus, statusInvariant, transitionCheck } from '../status';

export const statusLabels: Record<VideoStatus, string> = { draft: 'Szkic', prompt_ready: 'Prompt gotowy', generated: 'Wideo gotowe', reviewed: 'Sprawdzone', published: 'Opublikowane' };
export default function ProductionPanel({ sign, onSave }: { sign: SeriesSign; onSave: (sign: SeriesSign) => boolean }) {
  const [url, setUrl] = useState(sign.video.url ?? '');
  const [checkedBy, setCheckedBy] = useState(sign.review.checked_by ?? '');
  const [matches, setMatches] = useState(sign.review.matches_teacher_plate);
  const [notes, setNotes] = useState(sign.review.notes);
  const [target, setTarget] = useState<VideoStatus>('prompt_ready');
  const [message, setMessage] = useState('');
  const dirty = url !== (sign.video.url ?? '') || checkedBy !== (sign.review.checked_by ?? '') || matches !== sign.review.matches_teacher_plate || notes !== sign.review.notes;
  const check = transitionCheck(sign, target);
  return <section className="series-production" aria-labelledby="production-title">
    <h3 id="production-title">Panel produkcji</h3>
    <p>Aktualny status: <span className="badge">{statusLabels[sign.video.status]}</span></p>
    <form onSubmit={event => {
      event.preventDefault();
      const nextUrl = nonempty(url) ? url.trim() : null;
      if (!validVideoUrl(nextUrl)) { setMessage('Podaj adres HTTP(S) lub lokalną ścieżkę /wideo/plik.mp4.'); return; }
      const changedVideo = nextUrl !== sign.video.url;
      let next: SeriesSign = { ...sign, video: { ...sign.video, url: nextUrl }, review: { matches_teacher_plate: changedVideo ? false : matches, checked_by: checkedBy.trim() || null, notes } };
      if (changedVideo || !statusInvariant(next).allowed) next = nextStatus(next, 'draft');
      if (onSave(next)) { setMatches(next.review.matches_teacher_plate); setUrl(nextUrl ?? ''); setCheckedBy(next.review.checked_by ?? ''); setMessage(changedVideo ? 'Zapisano. Zmiana wideo cofnęła status do szkicu i wyzerowała zgodność z tablicą.' : 'Zapisano dane produkcyjne.'); }
    }}>
      <label>URL wideo<input value={url} onChange={event => setUrl(event.target.value)} placeholder="https://… lub /wideo/plik.mp4" /></label>
      <label>Osoba sprawdzająca (checked_by)<input value={checkedBy} onChange={event => setCheckedBy(event.target.value)} /></label>
      <label className="check"><input type="checkbox" checked={matches} onChange={event => setMatches(event.target.checked)} />Wideo zgadza się z tablicą nauczyciela</label>
      <label>Notatki<textarea aria-label="Notatki" rows={3} value={notes} onChange={event => setNotes(event.target.value)} /></label>
      <button type="submit" className="primary">Zapisz dane produkcyjne</button>
    </form>
    <label>Docelowy status<select aria-label="Docelowy status" value={target} onChange={event => setTarget(event.target.value as VideoStatus)}>{statuses.map(status => <option key={status} value={status}>{statusLabels[status]}</option>)}</select></label>
    <button disabled={dirty || !check.allowed || target === sign.video.status} aria-describedby="status-blockers" onClick={() => {
      try { if (onSave(nextStatus(sign, target))) setMessage('Zmieniono status.'); }
      catch (error) { setMessage(error instanceof Error ? error.message : 'Nie można zmienić statusu.'); }
    }}>Zmień status</button>
    <div id="status-blockers">{dirty && <p>Zapisz dane przed zmianą statusu.</p>}{check.reasons.length > 0 && <><strong>Blokady:</strong><ul>{check.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul></>}</div>
    <p role="status">{message}</p>
    <p className="muted small">Flagi ruchu i kształtu dłoni nie są edytowalne w tym panelu. Samo zaznaczenie zgodności nie usuwa tych blokad.</p>
  </section>;
}

import { useRef, useState } from 'react';
import { statuses, type SeriesSign, type VideoStatus } from '../model';
import { filterSigns } from '../filters';
import { exportPrompts, promptRows } from '../prompt';
import { loadSeries, saveSeries } from '../store';
import SignDetail from './SignDetail';
import LearnMode from './LearnMode';
import { statusLabels } from './ProductionPanel';
import './series.css';

export default function SeriesPage() {
  const [initial] = useState(() => loadSeries());
  const [signs, setSigns] = useState(initial.signs);
  const [message, setMessage] = useState(initial.error);
  const [set, setSet] = useState<number | 'all'>('all');
  const [status, setStatus] = useState<VideoStatus | 'all'>('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [mode, setMode] = useState<'grid' | 'learn'>('grid');
  const [setPrompt, setSetPrompt] = useState('');
  const cardFocus = useRef<string | null>(null);
  const filtered = filterSigns(signs, set, status);
  const current = signs.find(sign => sign.id === selected);
  const index = current ? signs.indexOf(current) : -1;
  const save = (sign: SeriesSign) => {
    const next = signs.map(item => item.id === sign.id ? sign : item);
    try { saveSeries(localStorage, next); setSigns(next); setMessage('Zapisano lokalnie.'); return true; }
    catch (error) { setMessage(`Błąd zapisu: ${error instanceof Error ? error.message : 'Pamięć niedostępna.'}`); return false; }
  };
  const exportFile = (format: 'json' | 'csv') => {
    try {
      const content = exportPrompts(signs, format);
      const url = URL.createObjectURL(new Blob([content], { type: format === 'json' ? 'application/json;charset=utf-8' : 'text/csv;charset=utf-8' }));
      const link = document.createElement('a'); link.href = url; link.download = `migajmy-razem-prompty.${format}`; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage('Wyeksportowano 36 tekstów promptów. To nie generuje filmów.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Nie udało się eksportować.'); }
  };
  return <div className="series-module" lang="pl">
    <p className="notice warning series-banner">Opisy ruchów odczytano z tablicy automatycznie; wymagają potwierdzenia przez nauczyciela przed publikacją</p>
    <p>36 znaków alfabetu palcowego · 6 zestawów. Moduł składa tylko teksty promptów. Nie generuje wideo ani obrazów.</p>
    <div className="toolbar"><button aria-pressed={mode === 'grid'} onClick={() => { setMode('grid'); setSelected(null); }}>Przegląd serii</button><button aria-pressed={mode === 'learn'} onClick={() => { setMode('learn'); setSelected(null); }}>Tryb nauki</button><button onClick={() => exportFile('json')}>Eksport promptów JSON</button><button onClick={() => exportFile('csv')}>Eksport promptów CSV</button></div>
    <p role="status" aria-live="polite">{message}</p>
    {mode === 'learn' ? <LearnMode signs={signs} /> : current ? <SignDetail key={current.id} sign={current} onSave={save} previous={index > 0 ? () => setSelected(signs[index - 1].id) : undefined} next={index < signs.length - 1 ? () => setSelected(signs[index + 1].id) : undefined} close={() => { setSelected(null); requestAnimationFrame(() => document.getElementById(`series-card-${cardFocus.current}`)?.focus()); }} /> : <>
      <section className="panel series-filters" aria-label="Filtry serii"><label>Zestaw<select aria-label="Zestaw" value={set} onChange={event => { setSet(event.target.value === 'all' ? 'all' : Number(event.target.value)); setSetPrompt(''); }}><option value="all">Wszystkie zestawy</option>{[1, 2, 3, 4, 5, 6].map(number => <option key={number} value={number}>Zestaw {number}</option>)}</select></label><label>Status<select aria-label="Status" value={status} onChange={event => setStatus(event.target.value as VideoStatus | 'all')}><option value="all">Wszystkie statusy</option>{statuses.map(value => <option key={value} value={value}>{statusLabels[value]}</option>)}</select></label>
      <button disabled={set === 'all'} onClick={() => { try { setSetPrompt(promptRows(filterSigns(signs, set)).map(row => `${row.letter}\n${row.prompt}`).join('\n\n─────\n\n')); } catch (error) { setMessage(error instanceof Error ? error.message : 'Brak danych.'); } }}>Prompty zestawu</button>
      <span role="status">Wyniki: {filtered.length} / 36</span></section>
      {setPrompt && <section className="panel"><label>Podgląd promptów zestawu<textarea aria-label="Podgląd promptów zestawu" rows={12} readOnly value={setPrompt} /></label><button onClick={async () => { try { await navigator.clipboard.writeText(setPrompt); setMessage('Skopiowano prompty zestawu.'); } catch { setMessage('Nie udało się skopiować; użyj pola tekstowego.'); } }}>Kopiuj prompty zestawu</button></section>}
      {[1, 2, 3, 4, 5, 6].filter(number => set === 'all' || set === number).map(number => <section className="series-set" key={number} aria-labelledby={`series-set-${number}`}><h2 id={`series-set-${number}`}>Zestaw {number}</h2><div className="series-grid">{filtered.filter(sign => sign.set === number).map(sign => <button id={`series-card-${sign.id}`} className="series-card" key={sign.id} onClick={() => { cardFocus.current = sign.id; setSelected(sign.id); }} aria-label={`${sign.letter} — ${sign.keyword}, ${statusLabels[sign.video.status]}`}><span className="series-card-letter">{sign.letter}</span><strong>{sign.keyword}</strong><span className="series-card-video">{sign.video.url ? 'Wideo dostępne — otwórz znak' : 'Brak pliku wideo'}</span><span className="badge">{statusLabels[sign.video.status]}</span>{(sign.motion.needs_review || sign.handshape_needs_review) && <span className="series-review">Do potwierdzenia</span>}</button>)}</div>{!filtered.some(sign => sign.set === number) && <p>Brak znaków spełniających filtry.</p>}</section>)}
    </>}
  </div>;
}

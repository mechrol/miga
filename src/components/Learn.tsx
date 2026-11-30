import { useEffect, useMemo, useState } from 'react';
import { alphabet } from '../data/alphabet';
import { tokenize } from '../lib/tokenizer';

export default function Learn() {
  const [text, setText] = useState('Cześć!');
  const [split, setSplit] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useState(0);
  const [pace, setPace] = useState(1200);
  const tokens = useMemo(() => tokenize(text, split), [text, split]);
  const current = tokens[index];
  const tile = alphabet.find(l => l.label === current?.text);
  useEffect(() => {
    if (!playing || !tokens.length) return;
    const timer = window.setInterval(() => setIndex(i => {
      if (i+1 >= tokens.length) { setPlaying(false); return i; }
      return i+1;
    }), pace);
    return () => clearInterval(timer);
  }, [playing, pace, tokens.length]);
  return <>
    <section className="panel learning">
      <div>
        <p className="eyebrow">Z tekstu do gestu</p><h2>Przeliteruj po swojemu</h2>
        <label htmlFor="learn-text">Tekst do pokazania</label>
        <textarea id="learn-text" maxLength={500} rows={3} value={text} onChange={e => { setText(e.target.value); setIndex(0); setPlaying(false); }} />
        <label className="check"><input type="checkbox" checked={split} onChange={e => { setSplit(e.target.checked); setIndex(0); setPlaying(false); }} />Rozbij dwuznaki na pojedyncze litery</label>
        <p className="muted small">Domyślnie CH, CZ, RZ i SZ mają pierwszeństwo. To uproszczenie: w słowie „marznąć” R i Z mogą wymagać rozdzielenia. Q, V, X i cyfry nie występują na tej tablicy.</p>
        <div className="tokens" aria-label="Sekwencja znaków">{tokens.map((token, i) => <button key={i} className={`token ${token.kind} ${index === i ? 'selected' : ''}`} aria-label={`${token.kind === 'unsupported' ? 'Nieobsługiwany znak' : 'Pokaż'} ${token.text === ' ' ? 'spacja' : token.text}`} onClick={() => { setIndex(i); setPlaying(false); }}>{token.kind === 'space' ? '␣' : token.text}</button>)}</div>
        <div className="toolbar"><button className="primary" disabled={!tokens.length} onClick={() => { if (index >= tokens.length-1) setIndex(0); setPlaying(!playing); }}>{playing ? 'Wstrzymaj' : 'Odtwórz pokaz'}</button><button onClick={() => { setIndex(0); setPlaying(false); }}>Od początku</button></div>
        <label htmlFor="pace">Tempo pokazu <output>{(pace/1000).toFixed(1).replace('.', ',')} s / znak</output></label><input id="pace" type="range" min="400" max="3000" step="100" value={pace} onChange={e => setPace(+e.target.value)} />
      </div>
      <div className="slide" aria-label="Bieżący slajd">
        {tile ? <><img src={tile.image} alt={`Wzór znaku ${tile.label} z tablicy migowe love`} /><strong>{tile.label}</strong><span className={`badge ${tile.dynamic ? 'amber' : ''}`}>{tile.dynamic ? 'Dynamiczny · ilustracja nie pokazuje pełnego ruchu' : 'Statyczny'}</span></> : <><strong>{current?.kind === 'space' ? '␣' : current?.text ?? '—'}</strong><p>{current?.kind === 'unsupported' ? 'Znak nieobsługiwany' : current?.kind === 'space' ? 'Przerwa / spacja' : 'Wpisz tekst'}</p></>}
        <small>{tokens.length ? `${index+1} / ${tokens.length}` : 'Brak znaków'}</small>
      </div>
    </section>
    <section aria-labelledby="alphabet-title"><div className="section-heading"><div><p className="eyebrow">Tablica referencyjna</p><h2 id="alphabet-title">36 znaków, jeden alfabet</h2></div><span className="muted small">16 statycznych · 20 dynamicznych</span></div>
      <p className="muted">Wzory: „migowe love”, z dostarczonej tablicy. Strzałka oznacza ruch — sam układ palców nie wystarcza.</p>
      <div className="alphabet-grid">{alphabet.map(l => <figure className="letter-tile" key={l.id}><img loading="lazy" src={l.image} alt={`Litera ${l.label}, wzór z podpisem${l.dynamic ? ' i oznaczeniem ruchu' : ''}`} /><figcaption><strong>{l.label}</strong><span className={`badge ${l.dynamic ? 'amber' : ''}`}>{l.dynamic ? 'Dynamiczny' : 'Statyczny'}</span></figcaption></figure>)}</div>
    </section>
  </>;
}

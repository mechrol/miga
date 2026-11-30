import { useEffect, useRef, useState } from 'react';
import { alphabet, type Letter } from '../data/alphabet';
import type { Calibration as CalibrationData } from '../lib/types';
import type { evaluate } from '../lib/classifier';
import { useI18n } from '../i18n';
interface Props {
  data: CalibrationData; selected: Letter; choose: (letter: Letter) => void;
  active: boolean; capturing: boolean; captureLabel: string; count: number;
  record: () => void; remove: (letter?: Letter) => void;
  changeHand: (hand: 'left' | 'right') => void; exportData: () => void;
  importData: (file: File) => void;
}
export default function Calibration(props: Props) {
  const { t } = useI18n();
  const { data, selected, choose, capturing } = props;
  const tile = alphabet.find(l => l.label === selected)!;
  const [rows, setRows] = useState<ReturnType<typeof evaluate> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const worker = useRef<Worker | null>(null);
  useEffect(() => { setRows(null); setBusy(false); worker.current?.terminate(); }, [data.samples]);
  useEffect(() => () => worker.current?.terminate(), []);
  const assess = () => {
    setBusy(true); setError('');
    const task = new Worker(new URL('../lib/evaluate.worker.ts', import.meta.url), { type: 'module' });
    worker.current = task;
    task.onmessage = e => { setBusy(false); if (e.data.error) setError(t('evaluationFailed')); else setRows(e.data.rows); task.terminate(); };
    task.onerror = () => { setBusy(false); setError(t('assessmentFailed')); task.terminate(); };
    task.postMessage(data.samples);
  };
  return <>
    <section className="panel capture-panel">
      <div className="reference"><img src={tile.image} alt={t('patternLetter', { v0: selected })} /><span className={`badge ${tile.dynamic ? 'amber' : ''}`}>{tile.dynamic ? t('dynamic') : t('static')}</span></div>
      <div><p className="eyebrow">{t('yourPattern')} {selected}</p><h2>{t('teach')}</h2>
        <p>{t('recordHelp')}</p>
        {tile.dynamic && <p className="notice warning">{t('dynamicWarning')}</p>}
        <label htmlFor="hand">{t('dominantHand')}</label><select id="hand" value={data.hand} disabled={capturing} onChange={e => props.changeHand(e.target.value as 'left' | 'right')}><option value="right">{t('right')}</option><option value="left">{t('left')}</option></select>
        <div className="toolbar"><button className="primary" disabled={!props.active || capturing || data.samples.length >= 3000} onClick={props.record}>{capturing ? props.captureLabel : t('recordSamples', { v0: selected })}</button><button className="danger" disabled={capturing || !data.samples.some(s => s.letter === selected)} onClick={() => props.remove(selected)}>{t('removeSamples')} {selected}</button></div>
        {!props.active && <p className="muted small">{t('startCameraFirst')}</p>}
        {capturing && <><progress aria-label={t('recordingProgress')} max={30} value={props.count}/><p role="status">{props.captureLabel} · {props.count} {t('approxFrames')}</p></>}
      </div>
    </section>
    <section><div className="section-heading"><div><p className="eyebrow">{t('localLibrary')}</p><h2>{t('chooseLetter')}</h2></div><span className="badge">{data.samples.length} {t('sampleLimit')}</span></div>
      <div className="alphabet-grid calibration-grid">{alphabet.map(l => { const count = data.samples.filter(s => s.letter === l.label).length; return <button key={l.id} className={`letter-tile ${selected === l.label ? 'chosen' : ''}`} aria-pressed={selected === l.label} disabled={capturing} onClick={() => choose(l.label)} ><span className="sr-only">{t('calibrate')} </span><img loading="lazy" src={l.image} alt=""/><span className="tile-meta"><strong>{l.label}</strong><span>{count} {t('samples')}</span></span><span className={`badge ${l.dynamic ? 'amber' : ''}`}>{l.dynamic ? t('dynamicShape') : t('static')}</span></button>; })}</div>
    </section>
    <section className="panel"><h2>{t('yourData')}</h2><p className="muted">{t('dataHelp')}</p><div className="toolbar"><button onClick={props.exportData}>{t('exportJson')}</button><label className={`button ${capturing ? 'disabled' : ''}`}>{t('importJson')}<input className="file-input" type="file" accept="application/json,.json" disabled={capturing} aria-label={t('importCalibration')} onChange={e => { const file = e.target.files?.[0]; if (file) props.importData(file); e.target.value = ''; }}/></label><button className="danger" disabled={capturing || !data.samples.length} onClick={() => props.remove()}>{t('removeAll')}</button></div></section>
    <section className="panel"><div className="section-heading"><div><p className="eyebrow">{t('leaveOneOut')}</p><h2>{t('assessment')}</h2></div><button onClick={assess} disabled={busy || data.samples.length < 2 || capturing}>{busy ? t('calculating') : t('calculate')}</button></div><p className="muted">{t('assessmentHelp')}</p>{error && <p role="alert">{error}</p>}
      {rows ? <div className="evaluation">{rows.map(r => <article key={r.letter}><strong>{r.letter}</strong><span>{Math.round(r.correct / r.total * 100)}% <small>({r.correct}/{r.total})</small></span><span className="muted small">{t('confusions')} {Object.entries(r.confusions).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([l, n]) => `${l}: ${n}`).join(', ') || t('noConfusions')}</span></article>)}</div> : <p className="empty-inline">{data.samples.length < 2 ? t('needSamples') : t('runAssessment')}</p>}
    </section>
  </>;
}

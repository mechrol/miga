import { useEffect, useMemo, useRef, useState } from 'react';
import { alphabet, type Letter } from './data/alphabet';
import { useCamera } from './hooks/useCamera';
import { normalize } from './lib/normalize';
import { classify, fitThresholds, smoothPredictions, unknown } from './lib/classifier';
import { defaultSettings, initialAgent, stepAgent, type AgentSettings } from './lib/agent';
import { detectDirection, motionLetter, type WristFrame } from './lib/motion';
import { emptyCalibration, parseCalibration, STORAGE_KEY } from './lib/storage';
import type { Calibration as CalibrationData, Point, Prediction, Sample } from './lib/types';
import { LanguageSwitch, LocalizedError, errorMessage, m, useI18n, type Text } from './i18n';
import type { Key } from './i18n/pl';
import { localizeKnown } from './i18n/known';
import Calibration from './components/Calibration';
import Learn from './components/Learn';
import Limitations from './components/Limitations';
import PwaControls from './components/PwaControls';
import PartnerBanner from './components/PartnerBanner';
import { modules } from './modules/registry';
import LessonsPage from './modules/lessons/LessonsPage';

const seriesModule = modules[0];
const SeriesModule = seriesModule.component;
type Tab = 'tlumacz' | 'kalibracja' | 'alfabet' | 'ograniczenia' | 'seria' | 'lekcje';
interface Recording { letter: Letter; start: number; last: number; session: string; samples: Sample[] }

const phaseKeys: Record<string, Key> = {
  'brak dłoni': 'phaseAbsent', wykryto: 'phaseDetected', stabilizacja: 'phaseStabilizing',
  zatwierdzenie: 'phaseAccepted', odrzucono: 'phaseRejected',
};

function load(): { data: CalibrationData; error: Text } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return { data: stored ? parseCalibration(stored) : emptyCalibration(), error: '' };
  } catch {
    return { data: emptyCalibration(), error: m('loadError') };
  }
}
const percent = (n: number) => `${Math.round(n * 100)}%`;

export default function App() {
  const { t, lang } = useI18n();
  const [initial] = useState(load);
  const [data, setData] = useState(initial.data);
  const [tab, setTab] = useState<Tab>('tlumacz');
  const [notice, setNotice] = useState<Text>(initial.error);
  const [selected, setSelected] = useState<Letter>('A');
  const [settings, setSettings] = useState<AgentSettings>(defaultSettings);
  const [experimental, setExperimental] = useState(false);
  const [prediction, setPrediction] = useState<Prediction>(unknown('Brak kalibracji'));
  const [hasHand, setHasHand] = useState(false);
  const [agentView, setAgentView] = useState(initialAgent);
  const [text, setText] = useState('');
  const textRef = useRef('');
  const [announcement, setAnnouncement] = useState('');
  const [logs, setLogs] = useState<{ at: string; message: string }[]>([]);
  const lastLog = useRef('');
  const agent = useRef(initialAgent());
  const history = useRef<Prediction[]>([]);
  const trajectory = useRef<WristFrame[]>([]);
  const motion = useRef<{ base: Letter; target: Letter; until: number } | null>(null);
  const recording = useRef<Recording | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [captureLabel, setCaptureLabel] = useState('');
  const [captureCount, setCaptureCount] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const thresholds = useMemo(() => fitThresholds(data.samples), [data.samples]);

  const tabs: { id: Tab; label: string; note: string }[] = [
    { id: 'tlumacz', label: t('translator'), note: t('fromHand') },
    { id: 'kalibracja', label: t('calibration'), note: t('yourPatterns') },
    { id: 'alfabet', label: t('alphabet'), note: t('discover') },
    { id: 'ograniczenia', label: t('limitations'), note: t('worthKnowing') },
    { id: 'seria', label: seriesModule.label, note: 'Migajmy Razem' },
    { id: 'lekcje', label: 'Lekcje', note: 'Filmy z YouTube' },
  ];

  const resetAgent = (preserveLock = false) => {
    const lockedShape = preserveLock ? agent.current.lockedShape : null;
    agent.current = { ...initialAgent(), lockedShape }; history.current = []; trajectory.current = []; motion.current = null;
    setAgentView(agent.current);
    setPrediction(unknown(data.samples.length ? 'Pokaż dłoń' : 'Brak kalibracji'));
  };
  const log = (message: string) => {
    if (lastLog.current === message) return;
    lastLog.current = message;
    setLogs(items => [{ at: new Date().toLocaleTimeString(lang === 'en' ? 'en-GB' : 'pl-PL'), message }, ...items].slice(0, 60));
  };
  const updateText = (value: string) => { textRef.current = value; setText(value); };
  const append = (value: string) => {
    if (value === ' ' && (!textRef.current || textRef.current.endsWith(' '))) return;
    updateText(textRef.current + value);
    const what = value === ' ' ? t('spaceAdded') : t('letterAccepted', { v0: value });
    setAnnouncement(t('announcement', { v0: what, v1: textRef.current.length }));
  };
  const save = (next: CalibrationData) => {
    try {
      const validated = parseCalibration(JSON.stringify(next));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(validated));
      setData(validated); resetAgent(); return true;
    } catch (cause) {
      setNotice(m('saveError', { v0: errorMessage(cause, 'storageUnavailable') }));
      return false;
    }
  };
  const onFrame = (points: Point[] | null, now: number) => {
    setHasHand(!!points);
    let vector: number[] | null = null;
    if (points) {
      try { vector = normalize(points, data.hand); }
      catch { vector = null; }
    }
    const rec = recording.current;
    if (rec && vector && now >= rec.start + 3000 && now <= rec.start + 6200 && now - rec.last >= 85 && rec.samples.length < 30) {
      rec.samples.push({ letter: rec.letter, vector, session: rec.session, at: Date.now() }); rec.last = now; setCaptureCount(rec.samples.length);
    }
    if (tab !== 'tlumacz') return;
    if (!data.samples.length) { setPrediction(unknown('Brak kalibracji')); return; }
    let p = vector ? classify(vector, data.samples, thresholds) : unknown(points ? 'Niepoprawne punkty dłoni' : 'Brak dłoni');
    if (p.letter) history.current = [...history.current.slice(-4), p];
    else history.current = [p];
    p = smoothPredictions(history.current);
    const shape = p.letter;
    if (!points || !p.letter || (motion.current && motion.current.base !== shape)) { trajectory.current = []; motion.current = null; }
    if (points && p.letter) {
      trajectory.current = [...trajectory.current.filter(f => now - f.at <= 800), { x: points[0].x, y: points[0].y, at: now }];
      const target = experimental ? motionLetter(p.letter, detectDirection(trajectory.current)) : null;
      if (target && !motion.current) motion.current = { base: p.letter, target, until: now + 800 };
      if (experimental && motion.current && now < motion.current.until) {
        p = { ...p, letter: motion.current.target, candidates: [{ letter: motion.current.target, confidence: p.confidence }, ...p.candidates.slice(1)], reason: 'Niezweryfikowany eksperyment ruchu' };
      }
    }
    const dynamic = alphabet.find(l => l.label === p.letter)?.dynamic;
    const allowed = !dynamic || !!(experimental && motion.current && motion.current.target === p.letter && now < motion.current.until);
    setPrediction(p);
    const result = stepAgent(agent.current, { now, hand: !!points, prediction: p, allowed, shape, canSpace: !!textRef.current && !textRef.current.endsWith(' ') }, settings);
    const previousPhase = agent.current.phase;
    agent.current = result.state; setAgentView(result.state);
    if (result.append) append(result.append);
    if (result.log) log(localizeKnown(result.log, lang));
    else if (previousPhase !== result.state.phase && result.state.phase === 'brak dłoni') log(t('waiting'));
  };
  const camera = useCamera(onFrame);
  useEffect(() => {
    if (tab !== 'tlumacz' && tab !== 'kalibracja') camera.stop();
    resetAgent();
    if (recording.current) { recording.current = null; setCapturing(false); setNotice(m('tabCancelled')); }
    // Zmiana zakładki wyznacza nowy cykl decyzji; kalibracja nie emituje tekstu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);
  useEffect(() => {
    if (!capturing) return;
    const timer = setInterval(() => {
      const rec = recording.current;
      if (!rec) return;
      const elapsed = performance.now() - rec.start;
      setCaptureLabel(elapsed < 3000 ? t('prepare', { v0: Math.ceil((3000 - elapsed) / 1000) }) : t('recording'));
      if (elapsed >= 6200 || rec.samples.length >= 30) {
        recording.current = null; setCapturing(false);
        if (rec.samples.length < 15) { setNotice(m('tooFewFrames', { v0: rec.samples.length })); return; }
        const saved = save({ ...data, samples: [...data.samples, ...rec.samples].slice(0, 3000) });
        if (saved) setNotice(m('saved', { v0: rec.samples.length, v1: rec.letter }));
      }
    }, 100);
    return () => clearInterval(timer);
    // Dane są niezmienne w czasie nagrania; edycje są wtedy zablokowane.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capturing]);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const refresh = () => setVoices(speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('pl') && v.localService));
    refresh(); speechSynthesis.addEventListener('voiceschanged', refresh);
    return () => { speechSynthesis.removeEventListener('voiceschanged', refresh); speechSynthesis.cancel(); };
  }, []);
  const remove = (letter?: Letter) => {
    if (!confirm(letter ? t('removeLetterConfirm', { v0: letter }) : t('removeAllConfirm'))) return;
    if (save({ ...data, samples: letter ? data.samples.filter(s => s.letter !== letter) : [] })) {
      setNotice(letter ? m('removedLetter', { v0: letter }) : m('removedAll'));
    }
  };
  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'miga-kalibracja-v1.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(m('exported'));
  };
  const importData = async (file: File) => {
    try {
      if (file.size > 12_000_000) throw new LocalizedError(m('fileTooLarge'));
      const next = parseCalibration(await file.text());
      if (!confirm(t('replaceConfirm', { v0: next.samples.length }))) return;
      if (save(next)) setNotice(m('imported', { v0: next.samples.length }));
    } catch (cause) {
      setNotice(m('importError', { v0: errorMessage(cause) }));
    }
  };
  const setThreshold = (key: keyof AgentSettings, value: number) => { setSettings(s => ({ ...s, [key]: value })); resetAgent(true); };
  const currentTab = tabs.find(item => item.id === tab)!;
  const calibratedLetters = new Set(data.samples.map(s => s.letter)).size;
  const headings: Record<Exclude<Tab, 'seria' | 'lekcje'>, Key> = { tlumacz: 'headingTranslator', kalibracja: 'headingCalibration', alfabet: 'headingAlphabet', ograniczenia: 'headingLimitations' };
  const intros: Record<Exclude<Tab, 'seria' | 'lekcje'>, Key> = { tlumacz: 'introTranslator', kalibracja: 'introCalibration', alfabet: 'introAlphabet', ograniczenia: 'introLimitations' };
  const agentPhase = phaseKeys[agentView.phase] ? t(phaseKeys[agentView.phase]) : agentView.phase;

  return <>
    <a className="skip-link" href="#main">{t('skip')}</a>
    <header className="header"><div className="brand"><span className="brand-mark" aria-hidden="true">m</span><div><strong>miga<span>.</span></strong><small>{t('polishAlphabet')}</small></div></div><p className="prototype">{t('prototype')}</p><span className="local-badge"><span/>{t('local')}</span><LanguageSwitch/><PwaControls/></header>
    <PartnerBanner/>
    <div className="app-shell">
      <aside className="sidebar"><p className="eyebrow">{t('learningSpace')}</p><nav aria-label={t('mainTabs')}>{tabs.map((item, i) => <button key={item.id} aria-current={tab === item.id ? 'page' : undefined} onClick={() => { setTab(item.id); window.location.hash = item.id; }}><span className="nav-number">0{i + 1}</span><span><strong>{item.label}</strong><small>{item.note}</small></span>{tab === item.id && <span className="nav-arrow" aria-hidden="true">↗</span>}</button>)}</nav><div className="sidebar-bottom"><span className="badge">{t('yourCalibration')}</span><p><strong>{calibratedLetters}</strong> {t('of36')}</p><progress value={calibratedLetters} max={36} aria-label={t('calibratedCount')}/><small>{t('noReadyAnswers')}<br/>{t('startWithHand')}</small></div></aside>
      <main id="main"><div className="page-heading"><div><p className="eyebrow">Miga / {currentTab.label}</p><h1>{tab === 'seria' ? 'Seria edukacyjna – Migajmy Razem' : tab === 'lekcje' ? 'Lekcje wideo' : t(headings[tab])}</h1><p className="muted">{tab === 'seria' ? 'Alfabet palcowy · nauka i przygotowanie produkcji' : tab === 'lekcje' ? 'Filmy ładują się po kliknięciu, żeby nie łączyć się z YouTube bez Twojej decyzji.' : t(intros[tab])}</p></div><span className="edition">{t('draft')}<br/><strong>{t('localEdition')}</strong></span></div>
      {notice && <div className="notice global-notice" role="status"><span>{t(notice)}</span><button onClick={() => setNotice('')} aria-label={t('dismiss')}>×</button></div>}
      <div className={`workspace ${tab === 'kalibracja' ? 'calibration-workspace' : ''}`} hidden={tab !== 'tlumacz' && tab !== 'kalibracja'}>
        <section className="camera-panel" aria-label={t('cameraPreview')}><div className="camera-top"><span className="eyebrow light">{t('liveImage')}</span><span className={`camera-state ${camera.active ? 'on' : ''}`}><span/>{camera.active ? (hasHand ? t('handDetected') : t('searching')) : t('cameraOff')}</span></div><div className="viewfinder"><video ref={camera.video} muted playsInline aria-label={t('mirroredPreview')}/><canvas ref={camera.canvas} aria-label={t('skeleton')}/>{!camera.active && <div className="camera-empty"><svg width="58" height="58" viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="14" width="34" height="25" rx="6"/><path d="m15 14 4-6h10l4 6"/><circle cx="24" cy="26" r="7"/></svg><h2>{camera.loading ? t('preparingPreview') : t('startHand')}</h2><p>{t('imageOnDevice')}<br/>{t('oneHand')}</p></div>}<span className="view-corner tl"/><span className="view-corner tr"/><span className="view-corner bl"/><span className="view-corner br"/></div><div className="camera-bottom"><span className="small">{t('mirroredOneHand')}</span><button className={camera.active ? 'camera-stop' : 'cream'} disabled={camera.loading} onClick={() => { if (camera.active) { if (capturing) { recording.current = null; setCapturing(false); setNotice(m('cameraCancelled')); } camera.stop(); resetAgent(); } else void camera.start(); }}>{camera.loading ? t('loading') : camera.active ? t('stopCamera') : t('startCamera')}</button></div><p className="model-status" data-testid="model-state">{t('modelPrefix')} {localizeKnown(camera.model, lang)}</p>{camera.error && <p role="alert" className="camera-error">{localizeKnown(camera.error, lang)}</p>}</section>
        {tab === 'tlumacz' && <section className="panel prediction-panel"><p className="eyebrow">{t('reading')}</p><div className="prediction-heading"><h2>{t('currentShape')}</h2><span className="badge">{data.hand === 'left' ? t('leftHand') : t('rightHand')}</span></div>{!data.samples.length ? <div className="prediction-empty"><span className="empty-letter">?</span><h3>{t('firstGestures')}</h3><p>{t('noSamples')}</p><button className="primary" onClick={() => setTab('kalibracja')}>{t('goCalibration')}</button></div> : <><div className="prediction-value"><strong>{prediction.letter ?? '—'}</strong><div><span>{prediction.letter ? percent(prediction.confidence) : t('unknown')}</span><small>{prediction.letter ? t('weightedVotes') : localizeKnown(prediction.reason, lang)}</small></div></div>{prediction.letter && alphabet.find(l => l.label === prediction.letter)?.dynamic && <p className="notice warning small">{prediction.reason === 'Niezweryfikowany eksperyment ruchu' ? t('motionResult') : t('shapeOnly')}</p>}<div className="candidates"><h3>{t('closest')}</h3>{prediction.candidates.length ? prediction.candidates.map(c => <div key={c.letter}><strong>{c.letter}</strong><progress value={c.confidence} max="1" aria-label={t('confidenceLetter', { v0: c.letter })}/><span>{percent(c.confidence)}</span></div>) : <p className="muted small">{t('showCalibrated')}</p>}</div></>}
        <div className="agent-status"><span className="status-dot"/><div><strong>{t('agentPrefix')} {agentPhase}</strong><small>{agentView.phase === 'stabilizacja' || agentView.phase === 'wykryto' ? t('sameFrames', { v0: agentView.frames, v1: settings.frames }) : agentView.phase === 'zatwierdzenie' ? t('changeShape') : t('pipeline')}</small></div></div></section>}
      </div>
      {tab === 'tlumacz' && <>
        <section className="panel text-panel"><div className="section-heading"><div><p className="eyebrow">{t('yourText')}</p><h2>{t('messageHeading')}</h2></div><span className="muted small">{text.length} {t('characters')}</span></div><label htmlFor="buffer" className="sr-only">{t('buffer')}</label><textarea id="buffer" readOnly rows={2} value={text} placeholder={t('bufferPlaceholder')}/><div className="toolbar"><button className="primary" disabled={!text} onClick={async () => { try { await navigator.clipboard.writeText(text); setNotice(m('copied')); } catch { setNotice(m('copyFailed')); } }}>{t('copy')}</button><button disabled={!text} onClick={() => updateText([...text].slice(0, -1).join(''))}>{t('undo')}</button><button onClick={() => append(' ')}>{t('space')}</button><button className="danger" disabled={!text} onClick={() => { if (confirm(t('clearConfirm'))) { updateText(''); setAnnouncement(t('textCleared')); resetAgent(); } }}>{t('clear')}</button><button className="speech" disabled={!text || !voices.length} onClick={() => { speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = 'pl-PL'; utterance.voice = voices[0]; utterance.onerror = () => setNotice(m('speechFailed')); speechSynthesis.speak(utterance); }}>{t('readAloud')}</button></div>{!voices.length && <p className="small muted">{t('speechUnavailable')}</p>}<p className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</p></section>
        <div className="bottom-grid"><section className="panel"><p className="eyebrow">{t('customize')}</p><h2>{t('agentPace')}</h2><div className="sliders">{([{ key: 'confidence', label: t('minConfidence'), min: 0.5, max: 0.99, step: 0.01, display: percent(settings.confidence) }, { key: 'margin', label: t('margin'), min: 0.05, max: 0.6, step: 0.01, display: percent(settings.margin) }, { key: 'frames', label: t('frames'), min: 3, max: 40, step: 1, display: `${settings.frames}` }, { key: 'pauseMs', label: t('pause'), min: 700, max: 4000, step: 100, display: lang === 'en' ? `${(settings.pauseMs / 1000).toFixed(1)} s` : `${(settings.pauseMs / 1000).toFixed(1).replace('.', ',')} s` }] as const).map(s => <div key={s.key}><label htmlFor={s.key}>{s.label}<output>{s.display}</output></label><input id={s.key} type="range" min={s.min} max={s.max} step={s.step} value={settings[s.key]} onChange={e => setThreshold(s.key, +e.target.value)}/></div>)}</div><div className="experiment"><label className="check"><input type="checkbox" role="switch" checked={experimental} onChange={e => { setExperimental(e.target.checked); resetAgent(true); log(e.target.checked ? t('motionEnabled') : t('motionDisabled')); }}/><strong>{t('experimentalMotion')}</strong></label><span className="badge amber">{t('unverified')}</span><p className="small muted">{t('motionDetails')}</p></div></section><section className="panel log-panel"><div className="section-heading"><div><p className="eyebrow">{t('transparent')}</p><h2>{t('decisionLog')}</h2></div><button className="small" disabled={!logs.length} onClick={() => { setLogs([]); lastLog.current = ''; }}>{t('clearLog')}</button></div><ol className="decision-log" aria-label={t('recentDecisions')}>{logs.length ? logs.map((item, i) => <li key={`${item.at}-${i}`}><time>{item.at}</time><span>{item.message}</span></li>) : <li className="empty-log">{t('noDecisions')}<br/>{t('logHelp')}</li>}</ol><p className="small muted">{t('confidenceDisclaimer')}</p></section></div>
      </>}
      {tab === 'kalibracja' && <Calibration data={data} selected={selected} choose={setSelected} active={camera.active} capturing={capturing} captureLabel={captureLabel} count={captureCount} record={() => { recording.current = { letter: selected, start: performance.now(), last: 0, session: crypto.randomUUID(), samples: [] }; setCaptureCount(0); setCaptureLabel(t('prepare', { v0: 3 })); setCapturing(true); setNotice(''); }} remove={remove} changeHand={hand => { if (data.samples.length && !confirm(t('changeHandConfirm'))) return; if (save({ version: 1, hand, samples: [] })) setNotice(m('handChanged')); }} exportData={exportData} importData={importData}/>}
      {tab === 'alfabet' && <Learn/>}{tab === 'ograniczenia' && <Limitations/>}
      {tab === 'seria' && <SeriesModule/>}
      {tab === 'lekcje' && <LessonsPage/>}
      <footer><span>miga. <span className="muted">{t('footerLearning')}</span></span><span>{t('footerAlphabet')} <span aria-hidden="true">↗</span></span></footer>
      </main>
    </div>
  </>;
}

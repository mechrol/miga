import { useCallback, useEffect, useRef, useState } from 'react';
import { DrawingUtils, FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import type { Point } from '../lib/types';

type FrameCallback = (points: Point[] | null, now: number) => void;
export function useCamera(onFrame: FrameCallback) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const callback = useRef(onFrame); callback.current = onFrame;
  const stream = useRef<MediaStream | null>(null);
  const detector = useRef<HandLandmarker | null>(null);
  const raf = useRef(0);
  const generation = useRef(0);
  const busy = useRef(false);
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState('Niezaładowany');
  const [error, setError] = useState('');
  const stop = useCallback(() => {
    generation.current++;
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach(track => track.stop()); stream.current = null;
    detector.current?.close(); detector.current = null;
    if (video.current) video.current.srcObject = null;
    const c = canvas.current; c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    setActive(false); setModel('Niezaładowany');
    callback.current(null, performance.now());
  }, []);
  useEffect(() => () => {
    generation.current++;
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach(track => track.stop());
    detector.current?.close();
  }, []);
  const start = async () => {
    if (busy.current || active) return;
    busy.current = true; setLoading(true); setError(''); setModel('Ładowanie…');
    const token = ++generation.current;
    let stage = 'camera';
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Kamera wymaga localhost lub HTTPS oraz obsługującej ją przeglądarki.');
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
      if (token !== generation.current) { media.getTracks().forEach(t => t.stop()); return; }
      stream.current = media;
      const v = video.current;
      if (!v) throw new Error('Nie znaleziono podglądu kamery.');
      v.srcObject = media; await v.play();
      stage = 'model';
      const files = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
      const create = (delegate: 'GPU' | 'CPU') => HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: '/models/hand_landmarker.task', delegate },
        runningMode: 'VIDEO', numHands: 1,
      });
      let task: HandLandmarker;
      let delegate = 'GPU';
      try { task = await create('GPU'); }
      catch { delegate = 'CPU (tryb zapasowy)'; task = await create('CPU'); }
      if (token !== generation.current) { task.close(); return; }
      detector.current = task; setModel(`Gotowy · ${delegate}`); setActive(true);
      let lastTime = -1;
      const loop = (now: number) => {
        if (token !== generation.current) return;
        try {
          if (v.readyState >= 2 && v.currentTime !== lastTime) {
            lastTime = v.currentTime;
            const result = task.detectForVideo(v, now);
            const c = canvas.current;
            if (c) {
              if (c.width !== v.videoWidth || c.height !== v.videoHeight) { c.width = v.videoWidth; c.height = v.videoHeight; }
              const ctx = c.getContext('2d');
              if (ctx) {
                ctx.clearRect(0, 0, c.width, c.height);
                const drawing = new DrawingUtils(ctx);
                for (const hand of result.landmarks) {
                  drawing.drawConnectors(hand, HandLandmarker.HAND_CONNECTIONS, { color: '#8ff2bd', lineWidth: 3 });
                  drawing.drawLandmarks(hand, { color: '#fff2cb', radius: 3, lineWidth: 1 });
                }
              }
            }
            callback.current(result.landmarks[0] ?? null, now);
          }
          raf.current = requestAnimationFrame(loop);
        } catch (cause) {
          stop(); setError(`Błąd analizy klatki: ${cause instanceof Error ? cause.message : String(cause)}. Uruchom kamerę ponownie.`);
        }
      };
      raf.current = requestAnimationFrame(loop);
    } catch (cause) {
      if (token !== generation.current) return;
      stop();
      const name = cause instanceof DOMException ? cause.name : '';
      const message = name === 'NotAllowedError' ? 'Brak zgody na kamerę. Zezwól na dostęp w ustawieniach witryny i spróbuj ponownie.'
        : name === 'NotFoundError' ? 'Nie znaleziono kamery. Podłącz kamerę i spróbuj ponownie.'
        : name === 'NotReadableError' ? 'Kamera jest zajęta lub niedostępna. Zamknij inne aplikacje korzystające z kamery.'
        : stage === 'model' ? 'Nie udało się załadować modelu (GPU ani CPU). W katalogu app uruchom npm run setup i odśwież stronę.'
        : cause instanceof Error ? cause.message : 'Nie udało się uruchomić kamery.';
      setError(message);
    } finally { busy.current = false; setLoading(false); }
  };
  return { video, canvas, active, loading, model, error, start, stop };
}

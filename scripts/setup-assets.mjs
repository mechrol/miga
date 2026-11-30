import { cp, mkdir, stat, writeFile, rename, unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const model = path.join(root, 'public/models/hand_landmarker.task');
const url = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
try {
  await mkdir(path.dirname(model), { recursive: true });
  await cp(path.join(root, 'node_modules/@mediapipe/tasks-vision/wasm'), path.join(root, 'public/mediapipe/wasm'), { recursive: true });
  const exists = await stat(model).then(s => s.size > 0).catch(() => false);
  if (exists) console.log('Model już istnieje — pomijam pobieranie.');
  else {
    console.log('Pobieranie modelu dłoni (jednorazowo)…');
    const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = Buffer.from(await response.arrayBuffer());
    if (data.length < 1000000) throw new Error('Niekompletny model.');
    await writeFile(`${model}.download`, data);
    await rename(`${model}.download`, model);
    console.log(`Zapisano model: ${data.length} bajtów.`);
  }
  console.log('WASM i model są gotowe lokalnie.');
} catch (error) {
  await unlink(`${model}.download`).catch(() => {});
  console.error('Nie udało się przygotować zasobów MediaPipe. Sprawdź sieć i uruchom npm run setup ponownie. Istniejące zasoby nie zostały usunięte.\n', error.message);
  process.exitCode = 1;
}

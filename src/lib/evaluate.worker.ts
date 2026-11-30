import { evaluate } from './classifier';
import type { Sample } from './types';
self.onmessage = (event: MessageEvent<Sample[]>) => {
  try { self.postMessage({ rows: evaluate(event.data) }); }
  catch { self.postMessage({ error: 'Nie udało się obliczyć oceny próbek.' }); }
};

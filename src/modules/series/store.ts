import { parseSign, seriesSeed, type SeriesSign } from './model';
import { statusInvariant } from './status';

export const SERIES_STORAGE_KEY = 'miga.series.v1';
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>;
export type SeriesOverride = Pick<SeriesSign, 'id' | 'video' | 'review'>;
export function parseOverrides(raw: string, seed = seriesSeed): SeriesSign[] {
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object' || !('schema_version' in value) || value.schema_version !== 1 || !('overrides' in value) || !Array.isArray(value.overrides)) throw new Error('Nieprawidłowy format zapisanej serii.');
  const ids = new Set<string>();
  const result = structuredClone(seed);
  for (const entry of value.overrides) {
    if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string' || ids.has(entry.id) || Object.keys(entry).some(key => !['id', 'video', 'review'].includes(key))) throw new Error('Nieprawidłowe nadpisanie rekordu serii.');
    const index = result.findIndex(sign => sign.id === entry.id);
    if (index < 0) throw new Error('Nieznany znak w zapisanej serii.');
    ids.add(entry.id);
    const merged = parseSign({ ...result[index], ...entry });
    const invariant = statusInvariant(merged);
    if (!invariant.allowed) throw new Error(invariant.reasons.join(' '));
    result[index] = merged;
  }
  return result;
}
export function loadSeries(storage?: StoragePort): { signs: SeriesSign[]; error: string } {
  try {
    const raw = (storage ?? localStorage).getItem(SERIES_STORAGE_KEY);
    return { signs: raw ? parseOverrides(raw) : structuredClone(seriesSeed), error: '' };
  } catch (error) {
    return { signs: structuredClone(seriesSeed), error: `Nie udało się odczytać zapisu serii; użyto danych źródłowych. ${error instanceof Error ? error.message : ''} Zapis nie został usunięty.` };
  }
}
export function saveSeries(storage: StoragePort, signs: SeriesSign[]): void {
  const overrides: SeriesOverride[] = signs.filter(sign => {
    const original = seriesSeed.find(item => item.id === sign.id);
    return JSON.stringify(sign.video) !== JSON.stringify(original?.video) || JSON.stringify(sign.review) !== JSON.stringify(original?.review);
  }).map(({ id, video, review }) => ({ id, video, review }));
  const raw = JSON.stringify({ schema_version: 1, overrides });
  parseOverrides(raw);
  storage.setItem(SERIES_STORAGE_KEY, raw);
}

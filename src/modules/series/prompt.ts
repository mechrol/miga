import { nonempty, type SeriesSign } from './model';
import { describeMotion } from './motion';

export const GLOBAL_RULE = 'Nie wymyślaj gestu na podstawie litery ani słowa. Odwzoruj kształt dłoni z dostarczonej grafiki referencyjnej, a następnie wykonaj wyłącznie ruch wskazany w opisie. Jeśli opis nie wskazuje ruchu, dłoń pozostaje nieruchoma.\n\nW każdym filmie: jedna osoba wykonuje znak dominującą prawą dłonią; dłoń i wszystkie palce są widoczne; kamera pokazuje zbliżenie dłoni; ruch jest płynny, anatomicznie poprawny i bez deformacji; głos lektora jest po polsku; na ekranie nie pojawiają się napisy ani litery.';
export function generatePrompt(sign: SeriesSign): string {
  if (!nonempty(sign.scene) || !nonempty(sign.voiceover_pl) || !nonempty(sign.docx_handshape_text)) throw new Error(`${sign.letter}: brak sceny, lektora lub tekstu „Ruch dłoni” z DOCX. Nie można złożyć promptu.`);
  if (!nonempty(sign.reference_image.file)) throw new Error(`${sign.letter}: brak grafiki referencyjnej.`);
  return [GLOBAL_RULE, `Grafika referencyjna (dołącz ten plik): ${sign.reference_image.file}\n${sign.reference_image.attribution}`,
    `Ruch: ${describeMotion(sign)}`, `Scena: ${sign.scene}`, `Lektor: „${sign.voiceover_pl}”`,
    ...(sign.motion.needs_review || sign.handshape_needs_review ? ['PODGLĄD — opis ruchu lub kształtu dłoni wymaga potwierdzenia nauczyciela. Nie jest gotowy do produkcji.'] : []),
  ].join('\n\n');
}
export function promptRows(signs: SeriesSign[]) {
  return signs.map(sign => ({ id: sign.id, letter: sign.letter, set: sign.set, reference_image: sign.reference_image.file, preview_only: sign.motion.needs_review || sign.handshape_needs_review, prompt: generatePrompt(sign) }));
}
export function exportPrompts(signs: SeriesSign[], format: 'json' | 'csv'): string {
  const rows = promptRows(signs); // Atomic: an incomplete entry aborts the entire export.
  if (format === 'json') return JSON.stringify(rows, null, 2);
  const quote = (value: unknown) => `"${String(value).replaceAll('"', '""')}"`;
  return ['id,letter,set,reference_image,preview_only,prompt', ...rows.map(row => Object.values(row).map(quote).join(','))].join('\r\n');
}

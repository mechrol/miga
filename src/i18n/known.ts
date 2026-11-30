import { translate, type Lang } from './messages';
import type { Key } from './pl';

// Fixed Polish strings produced by the agent, classifier, camera hook and capture
// flow. Logic still compares internal phase ids, so only display text is mapped here.
const exact: Record<string, Key> = {
  'Brak kalibracji': 'noCalibration',
  'Pokaż dłoń': 'showHand',
  'Brak dłoni': 'noHand',
  'Niepoprawne punkty dłoni': 'invalidPoints',
  'Niezweryfikowany eksperyment ruchu': 'motionUnverified',
  'Poza zakresem kalibracji': 'outsideCalibration',
  'Kształt w zakresie kalibracji': 'withinCalibration',
  'Brak dłoni — oczekiwanie na gest lub spację': 'waiting',
  'Dodano spację po przerwie bez dłoni': 'pauseSpace',
  'za mała pewność': 'lowConfidence',
  'za mały margines nad drugim kandydatem': 'lowMargin',
  'Niezaładowany': 'unloaded',
  'Ładowanie…': 'loading',
  'CPU (tryb zapasowy)': 'cpuFallback',
  'Kamera wymaga localhost lub HTTPS oraz obsługującej ją przeglądarki.': 'cameraContext',
  'Nie znaleziono podglądu kamery.': 'noPreview',
  'Brak zgody na kamerę. Zezwól na dostęp w ustawieniach witryny i spróbuj ponownie.': 'cameraDenied',
  'Nie znaleziono kamery. Podłącz kamerę i spróbuj ponownie.': 'cameraMissing',
  'Kamera jest zajęta lub niedostępna. Zamknij inne aplikacje korzystające z kamery.': 'cameraBusy',
  'Nie udało się załadować modelu (GPU ani CPU). W katalogu app uruchom npm run setup i odśwież stronę.': 'modelFailed',
  'Nie udało się uruchomić kamery.': 'cameraFailed',
};

/** Returns the text for `lang`. Unknown strings are returned unchanged (never guessed). */
export function localizeKnown(text: string, lang: Lang): string {
  if (lang === 'pl') return text;
  const key = exact[text];
  if (key) return translate(lang, key);
  let match: RegExpMatchArray | null;
  if ((match = text.match(/^Gotowy · (GPU|CPU \(tryb zapasowy\))$/))) {
    return translate(lang, 'modelReady', { v0: match[1] === 'GPU' ? 'GPU' : translate(lang, 'cpuFallback') });
  }
  if ((match = text.match(/^Błąd analizy klatki: (.*)\. Uruchom kamerę ponownie\.$/s))) {
    return translate(lang, 'frameError', { v0: match[1] });
  }
  if ((match = text.match(/^Odrzucono: (.*)$/s))) {
    return translate(lang, 'rejected', { v0: localizeKnown(match[1], lang) });
  }
  if ((match = text.match(/^(\S+) wymaga ruchu; sam kształt nie wystarcza$/))) {
    return translate(lang, 'requiresMotion', { v0: match[1] });
  }
  if ((match = text.match(/^Zatwierdzono (\S+): pewność ([\d,]+), (\d+) klatek$/))) {
    return translate(lang, 'accepted', { v0: match[1], v1: match[2].replace(',', '.'), v2: match[3] });
  }
  return text;
}

/**
 * Rejestr lekcji wideo (YouTube). Nowe lekcje dopisujemy tutaj, bez zmian w komponentach.
 *
 * Każda lekcja to identyfikator YouTube (11 znaków z adresu filmu), tytuł i opis źródła.
 * Adresy są wyłącznie identyfikatorami; nie przechowujemy parametrów śledzących (np. `si=`).
 */

export interface Lesson {
  /** Stabilny, unikalny identyfikator (małe litery, cyfry, myślniki). */
  id: string;
  /** Tytuł widoczny w aplikacji. */
  title: string;
  /** 11-znakowy identyfikator wideo YouTube. */
  youtubeId: string;
  /** Skąd pochodzi lekcja (deklaracja właściciela, nie weryfikacja treści). */
  source: string;
}

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const LESSON_ID = /^[a-z0-9][a-z0-9-]{1,63}$/;

export const lessons: Lesson[] = [
  {
    id: 'lekcja-1',
    title: 'Lekcja 1',
    youtubeId: 'pWOTzbhnf5A',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-2',
    title: 'Lekcja 2',
    youtubeId: '_s9vcpCwxwc',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-3',
    title: 'Lekcja 3',
    youtubeId: '4YkXazQN29U',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-4',
    title: 'VTS 04 1',
    youtubeId: 'NJsL2EyMPnc',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-5',
    title: 'VTS 05 1',
    youtubeId: '6C5VNeA1CUU',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-6',
    title: 'VTS 06 1',
    youtubeId: '25iVNGsEnPk',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-7',
    title: 'VTS 07 1',
    youtubeId: 'VJOKQtiC6aE',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-8',
    title: 'VTS 08 1',
    youtubeId: 'FLmOXO6k4bQ',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-9',
    title: 'VTS 09 1',
    youtubeId: 'sjO-uFSI26k',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-10',
    title: 'VTS 10 1',
    youtubeId: '0WTTCdrdnUA',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-11',
    title: 'VTS 11 1',
    youtubeId: '33-zBYZXd3E',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-12',
    title: 'VTS 12 1',
    youtubeId: 'W00O_UcJIF4',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-13',
    title: 'VTS 13 1',
    youtubeId: '12tKP0MVIM8',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-14',
    title: 'VTS 14 1',
    youtubeId: 'y2UuM1EnH1U',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-15',
    title: 'VTS 15 1',
    youtubeId: 'KKiWmeHWRJw',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-16',
    title: 'VTS 16 1',
    youtubeId: 'FVFU5RjDudc',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-17',
    title: 'VTS 17 1',
    youtubeId: 'eQMRUZtY3T0',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-18',
    title: 'VTS 18 1',
    youtubeId: 'IjehAZszslA',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-19',
    title: 'VTS 19 1',
    youtubeId: 'BUVrLscDmfA',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-20',
    title: 'VTS 20 1',
    youtubeId: 'o_uHHWT757g',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-21',
    title: 'VTS 21 1',
    youtubeId: 'iAvXGIX1ymk',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-22',
    title: 'VTS 22 1',
    youtubeId: 'J0X_HsHzlMs',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-23',
    title: 'VTS 23 1',
    youtubeId: 'ap3X4Fq5wi8',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-24',
    title: 'VTS 24 1',
    youtubeId: 'da8H9FaWVIE',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-25',
    title: 'VTS 25 1',
    youtubeId: 'bVL9JFdVXZg',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-26',
    title: 'VTS 26 1',
    youtubeId: 'El97OjcKhP4',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-27',
    title: 'VTS 27 1',
    youtubeId: 'x-3jjAzCWL4',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-28',
    title: 'VTS 28 1',
    youtubeId: 'i8Hx0NTrZrE',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-29',
    title: 'VTS 29 1',
    youtubeId: 'j_wQp3hW7KE',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-30',
    title: 'VTS 30 1',
    youtubeId: '5wKNaN5hI5c',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-31',
    title: 'VTS 31 1',
    youtubeId: 'Sh5Wc1-2NiU',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-32',
    title: 'VTS 32 1',
    youtubeId: 'vMjbxkIFrmc',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-33',
    title: 'VTS 33 1',
    youtubeId: 'iGFX_pRHt6Q',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-34',
    title: 'VTS 34 1',
    youtubeId: '4WVzZfy7198',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-35',
    title: 'VTS 35 1',
    youtubeId: 'UZ_oDYp29eU',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-36',
    title: 'VTS 36 1',
    youtubeId: '5CKrhZG2k5o',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-37',
    title: 'VTS 37 1',
    youtubeId: 'qPjW7XXusQc',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-38',
    title: 'VTS 38 1',
    youtubeId: '-2VgbB3mv-g',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-39',
    title: 'VTS 39 1',
    youtubeId: 'IWdKmH3ynBs',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-40',
    title: 'VTS 40 1',
    youtubeId: 'HbeKX8wXvXk',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-41',
    title: 'VTS 41 1',
    youtubeId: 'ACuQ83sejLo',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-42',
    title: 'VTS 42 1',
    youtubeId: 'xWUgwgNzjGs',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-43',
    title: 'VTS 43 1',
    youtubeId: 'RJPS3DjG5k0',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
  {
    id: 'lekcja-44',
    title: 'VTS 44 1',
    youtubeId: 'GIjz4VLJTX4',
    source: 'Film podany przez właściciela projektu (YouTube)',
  },
];

export function isYouTubeId(value: string): boolean {
  return YOUTUBE_ID.test(value);
}

/**
 * Zwraca adres osadzenia w domenie bez ciasteczek śledzących.
 * Rzuca błąd dla każdego identyfikatora, który nie jest samym ID wideo (np. pełnym URL).
 */
export function embedUrl(youtubeId: string): string {
  if (!isYouTubeId(youtubeId)) {
    throw new Error('Nieprawidłowy identyfikator wideo YouTube.');
  }
  return `https://www.youtube-nocookie.com/embed/${youtubeId}`;
}

/** Zwraca listę problemów rejestru; pusta tablica oznacza poprawny rejestr. */
export function validateLessons(items: readonly Lesson[]): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const item of items) {
    if (!LESSON_ID.test(item.id)) problems.push(`Nieprawidłowy identyfikator lekcji: ${item.id}`);
    if (ids.has(item.id)) problems.push(`Zduplikowany identyfikator lekcji: ${item.id}`);
    ids.add(item.id);
    if (!item.title.trim()) problems.push(`Pusty tytuł lekcji: ${item.id}`);
    if (!isYouTubeId(item.youtubeId)) problems.push(`Nieprawidłowe ID YouTube w lekcji: ${item.id}`);
  }
  return problems;
}

// Konfiguracja PWA w jednym miejscu: manifest przeglądarki i reguły Workbox.
// Moduł jest importowany przez vite.config.ts (build) i przez testy (weryfikacja metadanych),
// dzięki czemu manifest i precache nie rozjeżdżają się z UI.

/** Kolor motywu aplikacji — ten sam co istniejący nagłówek i favicon. */
export const PWA_THEME_COLOR = '#153f35';

/** Granica wielkości pojedynczego pliku w precache Workbox. */
export const PWA_MAX_CACHE_FILE_BYTES = 16 * 1024 * 1024; // 16 MiB

/** Wzorce plików trafiających do precache. */
export const PWA_PRECACHE_PATTERNS = [
  '**/*.{js,css,html,ico,png,svg,webmanifest,wasm,task}',
];

export const pwaManifest = {
  id: '/',
  name: 'Miga — polski alfabet palcowy',
  short_name: 'Miga',
  description:
    'Lokalne narzędzie do kalibracji własnej dłoni, nauki 36 znaków polskiego alfabetu palcowego i układania z nich tekstu. Obraz nie opuszcza urządzenia.',
  lang: 'pl',
  dir: 'ltr' as const,
  start_url: '/',
  scope: '/',
  display: 'standalone' as const,
  orientation: 'any' as const,
  theme_color: PWA_THEME_COLOR,
  background_color: PWA_THEME_COLOR,
  categories: ['education', 'productivity'],
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

export const pwaWorkbox = {
  globPatterns: PWA_PRECACHE_PATTERNS,
  globIgnores: ['**/node_modules/**/*'],
  // Model MediaPipe ma ~7,8 MB, a wariant WASM ~11,5 MB — domyślne 2 MiB ich pominęłoby.
  maximumFileSizeToCacheInBytes: PWA_MAX_CACHE_FILE_BYTES,
  navigateFallback: 'index.html',
  // Strony lekcji są osobnymi plikami HTML: nieznany adres /lekcje/* nie może zostać
  // podmieniony na powłokę aplikacji.
  navigateFallbackDenylist: [/^\/lekcje\//],
  cleanupOutdatedCaches: true,
  // Nowy service worker czeka na zgodę użytkownika (registerType: 'prompt'),
  // ale po akceptacji przejmuje kontrolę nad otwartymi kartami.
  clientsClaim: true,
  skipWaiting: false,
};

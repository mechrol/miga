// Czysta logika PWA — bez DOM, testowalna w środowisku Node.
// Wykrywanie trybu zainstalowanego, platformy iOS oraz oferty instalacji.

export type InstallOffer = 'install' | 'installed' | 'ios-instructions' | 'none';

export interface InstallState {
  /** Przeglądarka zgłosiła zdarzenie beforeinstallprompt. */
  canInstall: boolean;
  /** Aplikacja działa w trybie zainstalowanym (display-mode albo navigator.standalone). */
  installed: boolean;
  /** iOS / iPadOS — tam instalacja odbywa się ręcznie przez Safari. */
  isIos: boolean;
}

/** display-mode: browser | standalone | minimal-ui | fullscreen */
export function isStandaloneDisplay(displayMode: string): boolean {
  return displayMode === 'standalone' || displayMode === 'fullscreen' || displayMode === 'minimal-ui';
}

/**
 * iPadOS 13+ udaje macOS, więc samo „Macintosh” nie wystarcza —
 * rozpoznajemy go po ekranie dotykowym.
 */
export function isIosLike(userAgent: string, maxTouchPoints = 0): boolean {
  const ua = (userAgent || '').toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return true;
  return ua.includes('macintosh') && maxTouchPoints > 1;
}

/**
 * Co pokazać użytkownikowi. Kolejność ma znaczenie: zainstalowana aplikacja
 * nie proponuje instalacji, a iOS dostaje instrukcję ręczną.
 */
export function resolveInstallOffer(state: InstallState): InstallOffer {
  if (state.installed) return 'installed';
  if (state.canInstall) return 'install';
  if (state.isIos) return 'ios-instructions';
  return 'none';
}

/** Czy iOS pokazuje instrukcję „Udostępnij → Dodaj do ekranu głównego”. */
export function needsIosInstructions(state: InstallState): boolean {
  return resolveInstallOffer(state) === 'ios-instructions';
}

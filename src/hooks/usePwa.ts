import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { isIosLike, isStandaloneDisplay, resolveInstallOffer, type InstallOffer } from '../lib/pwa';

/** Zdarzenie `beforeinstallprompt` nie jest opisane w standardowych typach DOM. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface PwaState {
  /** 'install' — przeglądarka dała zdarzenie beforeinstallprompt. */
  offer: InstallOffer;
  /** Aplikacja działa w trybie zainstalowanym (display-mode: standalone / navigator.standalone). */
  installed: boolean;
  /** iOS / iPadOS — instalacja tylko ręcznie przez Safari. */
  isIos: boolean;
  /** Brak łączności sieciowej wg navigator.onLine. */
  offline: boolean;
  /** Czeka nowa wersja service workera — wymaga świadomej zgody użytkownika. */
  updateAvailable: boolean;
  /** Wywołanie `prompt()` na zapisanym zdarzeniu instalacji. */
  install: () => Promise<void>;
  /** Akceptacja nowej wersji: updateSW(true) + przeładowanie strony. */
  applyUpdate: () => Promise<void>;
}

/**
 * Rejestracja service workera w trybie „prompt” — nowa wersja nigdy nie przeładowuje
 * strony samoczynnie; czeka na kliknięcie użytkownika.
 */
export function usePwa(): PwaState {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [offline, setOffline] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);

  // Service worker rejestrujemy raz; wywołanie jest asynchroniczne, więc trzymamy referencję.
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    updateSWRef.current = registerSW({
      immediate: true,
      onNeedRefresh: () => setUpdateAvailable(true),
      // Nowy worker przejął kontrolę — jawnie przeładowujemy stronę.
      onNeedReload: () => window.location.reload(),
      onRegisterError: () => setUpdateAvailable(false),
    });
  }, []);

  // Instalacja: przeglądarka zgłasza gotowość, my pokazujemy przycisk.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setInstalled(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  // Tryb zainstalowany: display-mode: standalone (Chrome/Edge/Android) oraz
  // navigator.standalone (iOS Safari). Sprawdzamy też zmianę display-mode.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const read = () => {
      const standalone = window.matchMedia?.('(display-mode: standalone)')?.matches ?? false;
      const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
      setInstalled(isStandaloneDisplay(standalone ? 'standalone' : 'browser') || iosStandalone);
    };
    read();
    const query = window.matchMedia?.('(display-mode: standalone)');
    query?.addEventListener?.('change', read);
    return () => query?.removeEventListener?.('change', read);
  }, []);

  // Połączenie sieciowe: navigator.onLine plus zdarzenia online/offline.
  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const read = () => setOffline(!navigator.onLine);
    read();
    window.addEventListener('online', read);
    window.addEventListener('offline', read);
    return () => {
      window.removeEventListener('online', read);
      window.removeEventListener('offline', read);
    };
  }, []);

  // iOS nie udostępnia beforeinstallprompt — instalacja odbywa się ręcznie w Safari.
  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    setIsIos(isIosLike(navigator.userAgent, navigator.maxTouchPoints ?? 0));
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }, [deferredPrompt]);

  const applyUpdate = useCallback(async () => {
    if (!updateSWRef.current) return;
    setUpdateAvailable(false);
    // updateSW(true) nakazuje nowemu workerowi przejąć kontrolę; reload następuje w onNeedReload.
    await updateSWRef.current(true);
  }, []);

  return {
    offer: resolveInstallOffer({ canInstall: !!deferredPrompt, installed, isIos }),
    installed,
    isIos,
    offline,
    updateAvailable,
    install,
    applyUpdate,
  };
}

import { useEffect, useRef, useState } from 'react';
import { usePwa } from '../hooks/usePwa';
import { useI18n } from '../i18n';

/**
 * Dyskretny pasek PWA w nagłówku: instalacja, stan sieci i gotowość aktualizacji.
 * Wszystkie komunikaty trafiają do jednej regionu aria-live, żeby czytnik ekranu
 * ogłaszał zmiany raz i właściwym językiem.
 */
export default function PwaControls() {
  const { t } = useI18n();
  const { offer, offline, updateAvailable, install, applyUpdate } = usePwa();
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const [offlineDismissed, setOfflineDismissed] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const previousUpdate = useRef(false);
  const previousOffline = useRef(false);

  // Nowa wersja pojawia się ponownie, gdy service worker zgłosi świeżą aktualizację.
  useEffect(() => {
    if (updateAvailable && !previousUpdate.current) setUpdateDismissed(false);
    previousUpdate.current = updateAvailable;
  }, [updateAvailable]);

  // Powrót do sieci przywraca pasek o trybie offline.
  useEffect(() => {
    if (offline !== previousOffline.current) setOfflineDismissed(false);
    previousOffline.current = offline;
  }, [offline]);

  const updateVisible = updateAvailable && !updateDismissed;
  const offlineVisible = offline && !offlineDismissed;

  const messages: string[] = [];
  if (updateVisible) messages.push(t('updateAvailable'));
  if (offlineVisible) messages.push(t('offlineMessage'));
  const announcementText = messages.join(' ');

  useEffect(() => {
    setAnnouncement(announcementText);
  }, [announcementText]);

  return (
    <div className="pwa-region">
      <p className="sr-only" role="status" aria-live="polite">{announcement}</p>

      {updateVisible && (
        <div className="pwa-chip update">
          <span>{t('newVersion')}</span>
          <button type="button" onClick={() => void applyUpdate()}>{t('update')}</button>
          <button
            type="button"
            className="pwa-dismiss"
            aria-label={t('dismissUpdate')}
            onClick={() => setUpdateDismissed(true)}
          >×</button>
        </div>
      )}

      {offlineVisible && (
        <div className="pwa-chip offline">
          <span>{t('offlineVersion')}</span>
          <button
            type="button"
            className="pwa-dismiss"
            aria-label={t('dismissOffline')}
            onClick={() => setOfflineDismissed(true)}
          >×</button>
        </div>
      )}

      {offer === 'install' && (
        <button type="button" className="pwa-install" onClick={() => void install()}>
          {t('install')}
        </button>
      )}

      {offer === 'ios-instructions' && (
        <p className="pwa-chip ios">
          {t('inSafari')} <strong>{t('safariSteps')}</strong>
        </p>
      )}

      {offer === 'installed' && <span className="pwa-chip installed">{t('installed')}</span>}
    </div>
  );
}

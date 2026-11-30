import { describe, expect, it } from 'vitest';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PWA_MAX_CACHE_FILE_BYTES, pwaManifest, pwaWorkbox } from './pwa-config';

const publicDir = path.join(fileURLToPath(new URL('../../', import.meta.url)), 'public');

describe('manifest PWA', () => {
  it('ma polskie metadane i tryb standalone', () => {
    expect(pwaManifest.lang).toBe('pl');
    expect(pwaManifest.dir).toBe('ltr');
    expect(pwaManifest.display).toBe('standalone');
    expect(pwaManifest.start_url).toBe('/');
    expect(pwaManifest.scope).toBe('/');
    expect(pwaManifest.name).toContain('Miga');
    expect(pwaManifest.short_name).toBe('Miga');
    expect(pwaManifest.description.length).toBeGreaterThan(20);
  });
  it('kolor motywu i tła zgadza się z resztą aplikacji', () => {
    expect(pwaManifest.theme_color).toBe('#153f35');
    expect(pwaManifest.background_color).toBe('#153f35');
  });
  it('deklaruje ikony 192/512 oraz maskowalne', () => {
    const byPurpose = (purpose: string) => pwaManifest.icons.filter(icon => icon.purpose === purpose);
    expect(byPurpose('any').map(icon => icon.sizes)).toEqual(['192x192', '512x512']);
    expect(byPurpose('maskable').map(icon => icon.sizes)).toEqual(['192x192', '512x512']);
  });
  it('nie deklaruje skrótów (nieobsługiwane przez przeglądarki mobilne)', () => {
    expect('shortcuts' in pwaManifest).toBe(false);
  });
});

describe('pliki ikon', () => {
  it('wszystkie ikony z manifestu istnieją i są niepuste', async () => {
    for (const icon of pwaManifest.icons) {
      const file = path.join(publicDir, icon.src.replace(/^\//, ''));
      const info = await stat(file);
      expect(info.size, `${icon.src} nie istnieje lub jest pusty`).toBeGreaterThan(0);
    }
  });
  it('ikona Apple’a istnieje', async () => {
    const info = await stat(path.join(publicDir, 'icons/apple-touch-icon.png'));
    expect(info.size).toBeGreaterThan(0);
  });
});

describe('reguły precache Workbox', () => {
  it('obejmuje JS, CSS, HTML, PNG, WASM i model MediaPipe', () => {
    const patterns = pwaWorkbox.globPatterns.join(' ');
    expect(patterns).toContain('js');
    expect(patterns).toContain('css');
    expect(patterns).toContain('html');
    expect(patterns).toContain('png');
    expect(patterns).toContain('wasm');
    expect(patterns).toContain('task');
  });
  it('ma fallback SPA dla nawigacji', () => {
    expect(pwaWorkbox.navigateFallback).toBe('index.html');
  });
  it('nie podmienia stron lekcji na powłokę aplikacji', () => {
    const denylist = pwaWorkbox.navigateFallbackDenylist;
    expect(denylist.some(pattern => pattern.test('/lekcje/lekcja-3.html'))).toBe(true);
    expect(denylist.some(pattern => pattern.test('/'))).toBe(false);
  });
  it('nie ustawia skipWaiting — aktualizacja wymaga zgody użytkownika', () => {
    expect(pwaWorkbox.skipWaiting).toBe(false);
    expect(pwaWorkbox.clientsClaim).toBe(true);
  });
  it('limit rozmiaru pliku przekracza największy asset (model ~7,8 MB, WASM ~11,5 MB)', async () => {
    const model = await stat(path.join(publicDir, 'models/hand_landmarker.task'));
    expect(model.size).toBeGreaterThan(2 * 1024 * 1024);
    expect(PWA_MAX_CACHE_FILE_BYTES).toBeGreaterThan(model.size);
  });
});

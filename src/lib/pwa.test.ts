import { describe, expect, it } from 'vitest';
import { isIosLike, isStandaloneDisplay, needsIosInstructions, resolveInstallOffer } from './pwa';

describe('isStandaloneDisplay', () => {
  it('rozpoznaje tryby zainstalowane', () => {
    expect(isStandaloneDisplay('standalone')).toBe(true);
    expect(isStandaloneDisplay('fullscreen')).toBe(true);
    expect(isStandaloneDisplay('minimal-ui')).toBe(true);
  });
  it('zwykła przeglądarka to nie tryb zainstalowany', () => {
    expect(isStandaloneDisplay('browser')).toBe(false);
    expect(isStandaloneDisplay('')).toBe(false);
  });
});

describe('isIosLike', () => {
  it('wykrywa iPhone, iPad i iPod', () => {
    expect(isIosLike('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe(true);
    expect(isIosLike('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)')).toBe(true);
    expect(isIosLike('Mozilla/5.0 (iPod touch; CPU iPhone OS 15_0 like Mac OS X)')).toBe(true);
  });
  it('iPadOS 13+ udający macOS wymaga ekranu dotykowego', () => {
    const ipad = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';
    expect(isIosLike(ipad, 5)).toBe(true);
    expect(isIosLike(ipad, 0)).toBe(false);
  });
  it('desktopy i Android to nie iOS', () => {
    expect(isIosLike('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe(false);
    expect(isIosLike('Mozilla/5.0 (Linux; Android 14; Pixel 8)')).toBe(false);
  });
});

describe('resolveInstallOffer', () => {
  it('gdy przeglądarka dała beforeinstallprompt, pokazujemy przycisk instalacji', () => {
    expect(resolveInstallOffer({ canInstall: true, installed: false, isIos: false })).toBe('install');
  });
  it('zainstalowana aplikacja nie proponuje instalacji', () => {
    expect(resolveInstallOffer({ canInstall: true, installed: true, isIos: true })).toBe('installed');
  });
  it('iOS bez beforeinstallprompt dostaje instrukcję ręczną', () => {
    expect(resolveInstallOffer({ canInstall: false, installed: false, isIos: true })).toBe('ios-instructions');
    expect(needsIosInstructions({ canInstall: false, installed: false, isIos: true })).toBe(true);
  });
  it('przeglądarka bez wsparcia instalacji nie pokazuje niczego', () => {
    expect(resolveInstallOffer({ canInstall: false, installed: false, isIos: false })).toBe('none');
    expect(needsIosInstructions({ canInstall: false, installed: false, isIos: false })).toBe(false);
  });
});

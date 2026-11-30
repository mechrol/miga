import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { translate, type Lang } from './messages';
export { m, errorMessage, LocalizedError } from './messages';
export type { Message, Text, Lang } from './messages';

export const LANGUAGE_KEY = 'miga.language.v1';
export function readLanguage(): Lang {
  try { return localStorage.getItem(LANGUAGE_KEY) === 'en' ? 'en' : 'pl'; }
  catch { return 'pl'; }
}
export function applyLanguage(lang: Lang) {
  // Storage can be unavailable; switching still works for the current session.
  try { localStorage.setItem(LANGUAGE_KEY, lang); } catch { /* Keep the in-memory choice. */ }
  document.documentElement.lang = lang;
  document.title = translate(lang, 'title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', translate(lang, 'description'));
}
interface I18n { lang: Lang; setLang: (lang: Lang) => void; t: (input: Parameters<typeof translate>[1], values?: Parameters<typeof translate>[2]) => string }
const Context = createContext<I18n | null>(null);
export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readLanguage);
  useEffect(() => applyLanguage(lang), [lang]);
  const value = useMemo(() => ({ lang, setLang, t: (input: Parameters<typeof translate>[1], values?: Parameters<typeof translate>[2]) => translate(lang, input, values) }), [lang]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useI18n() {
  const context = useContext(Context);
  if (!context) throw new Error('useI18n requires I18nProvider');
  return context;
}
export function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  return <div className="language-switch" role="group" aria-label={t('language')}>
    {(['pl', 'en'] as const).map(value => <button key={value} type="button" lang={value} aria-pressed={lang === value} onClick={() => setLang(value)}>{value.toUpperCase()}</button>)}
  </div>;
}

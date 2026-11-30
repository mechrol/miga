import { pl, type Key } from './pl';
import { en } from './en';

export type Lang = 'pl' | 'en';
export type Value = string | number | Message | null | undefined;
export interface Message { key: Key; values?: Record<string, Value> }
export const m = (key: Key, values?: Message['values']): Message => ({ key, values });
export type Text = Message | '';
export function translate(lang: Lang, input: Key | Text, values?: Message['values']): string {
  if (!input) return '';
  const message = typeof input === 'string' ? m(input, values) : input;
  return (lang === 'pl' ? pl : en)[message.key].replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = message.values?.[name];
    return typeof value === 'object' && value !== null ? translate(lang, value) : String(value ?? '');
  });
}

// Errors keep their original Polish message for diagnostics; UI uses the descriptor.
export class LocalizedError extends Error {
  constructor(readonly localized: Message) { super(translate('pl', localized)); }
}
export function errorMessage(cause: unknown, fallback: Key = 'unknownError'): Message {
  return cause instanceof LocalizedError ? cause.localized : m(fallback);
}

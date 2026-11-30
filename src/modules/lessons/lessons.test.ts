import { describe, expect, it } from 'vitest';
import { embedUrl, isYouTubeId, lessons, validateLessons } from './lessons';

describe('rejestr lekcji', () => {
  it('zawiera poprawny rejestr lekcji', () => {
    expect(validateLessons(lessons)).toEqual([]);
  });

  it('nie powtarza tego samego filmu YouTube w kilku wpisach', () => {
    const ids = lessons.map(lesson => lesson.youtubeId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('pierwsza lekcja używa identyfikatora z przekazanego kodu osadzenia', () => {
    expect(lessons[0].youtubeId).toBe('pWOTzbhnf5A');
  });

  it('wykrywa zduplikowane i błędne identyfikatory', () => {
    const problems = validateLessons([
      { id: 'a-1', title: 'A', youtubeId: 'pWOTzbhnf5A', source: 's' },
      { id: 'a-1', title: 'B', youtubeId: 'https://youtu.be/x', source: 's' },
      { id: 'Zła ID', title: ' ', youtubeId: 'short', source: 's' },
    ]);
    expect(problems.some(p => p.includes('Zduplikowany'))).toBe(true);
    expect(problems.some(p => p.includes('Nieprawidłowe ID YouTube'))).toBe(true);
    expect(problems.some(p => p.includes('Nieprawidłowy identyfikator lekcji'))).toBe(true);
    expect(problems.some(p => p.includes('Pusty tytuł'))).toBe(true);
  });
});

describe('adres osadzenia', () => {
  it('używa domeny bez ciasteczek i nie dodaje parametrów śledzących', () => {
    expect(embedUrl('pWOTzbhnf5A')).toBe('https://www.youtube-nocookie.com/embed/pWOTzbhnf5A');
  });

  it('odrzuca pełny adres zamiast samego identyfikatora', () => {
    expect(() => embedUrl('https://youtu.be/pWOTzbhnf5A')).toThrow();
    expect(() => embedUrl('pWOTzbhnf5A?si=abc')).toThrow();
  });

  it('akceptuje wyłącznie 11 znaków z dozwolonego zestawu', () => {
    expect(isYouTubeId('pWOTzbhnf5A')).toBe(true);
    expect(isYouTubeId('pWOTzbhnf5')).toBe(false);
    expect(isYouTubeId('pWOTzbhnf5A!')).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { expectedFiles, expectedKeywords, expectedLetters, motionTypes, parseSeed, parseSign, seriesSeed, validVideoUrl, type SeriesSign } from './model';
import { describeMotion, motionDescriptions } from './motion';
import { canPromptReady, canPublish, nextStatus, statusInvariant, transitionCheck } from './status';
import { exportPrompts, generatePrompt, GLOBAL_RULE, promptRows } from './prompt';
import { filterSigns, learningSequence, nextLearningIndex } from './filters';
import { loadSeries, parseOverrides, saveSeries, SERIES_STORAGE_KEY } from './store';

const sign = (letter = 'A'): SeriesSign => structuredClone(seriesSeed.find(item => item.letter === letter)!);
const publishable = (): SeriesSign => ({ ...sign(), video: { status: 'reviewed', url: 'https://example.test/a.mp4', duration_s: 10 }, review: { matches_teacher_plate: true, checked_by: 'Nauczyciel testowy', notes: '' } });

describe('seed i kontrakt', () => {
  it('36 znaków, sześć zestawów po sześć, kolejność i słowa', () => {
    expect(seriesSeed).toHaveLength(36);
    expect(new Set(seriesSeed.map(s => s.id)).size).toBe(36);
    expect(seriesSeed.map(s => s.letter)).toEqual(expectedLetters);
    expect(seriesSeed.map(s => s.keyword)).toEqual(expectedKeywords);
    for (let set = 1; set <= 6; set++) expect(filterSigns(seriesSeed, set)).toHaveLength(6);
    expect(filterSigns(seriesSeed, 6).map(s => s.letter)).toEqual(['U', 'W', 'Y', 'Z', 'Ź', 'Ż']);
  });
  it.each(seriesSeed)('$letter: kompletne pola, poprawny wycinek i istniejący PNG', s => {
    expect(s.letter.trim()).not.toBe(''); expect(s.keyword.trim()).not.toBe('');
    expect(s.reference_image.crop).toEqual({ row: s.set, col: (s.order - 1) % 6 + 1 });
    expect(s.reference_image.file).toBe(`/alphabet/${expectedFiles[s.order - 1]}.png`);
    expect(existsSync(resolve('public', s.reference_image.file!.slice(1)))).toBe(true);
    expect(s.scene?.trim()).toBeTruthy(); expect(s.voiceover_pl?.trim()).toBeTruthy(); expect(s.docx_handshape_text?.trim()).toBeTruthy();
    expect(s.schema_version).toBe(1); expect(s.video.status).toBe('draft');
  });
  it('odrzuca błędną liczność, duplikaty, kolejność, słowa, crop i wersję', () => {
    expect(() => parseSeed([])).toThrow();
    for (const mutation of ['id', 'letter', 'keyword', 'crop', 'schema_version']) {
      const seed = structuredClone(seriesSeed);
      if (mutation === 'id') seed[1].id = seed[0].id;
      if (mutation === 'letter') seed[0].letter = 'B';
      if (mutation === 'keyword') seed[0].keyword = 'Inne';
      if (mutation === 'crop') seed[0].reference_image.crop.col = 2;
      if (mutation === 'schema_version') Object.assign(seed[0], { schema_version: 2 });
      expect(() => parseSeed(seed)).toThrow();
    }
  });
  it('dopuszcza brak DOCX jako null, ale nie brak pola', () => {
    const s = sign(); s.scene = null; s.voiceover_pl = null; s.docx_handshape_text = null;
    expect(parseSign(s).scene).toBeNull();
    expect(() => parseSign({ ...s, scene: undefined })).toThrow();
  });
  it('odrzuca nieprawidłowe zagnieżdżone pola', () => {
    expect(() => parseSign({ ...sign(), motion: { type: 'fly', confidence: 'low', needs_review: false } })).toThrow();
    expect(() => parseSign({ ...sign(), video: { status: 'draft', url: 'javascript:alert(1)', duration_s: -1 } })).toThrow();
  });
});

describe('ruch i flagi wg tablicy', () => {
  const groups = {
    none: 'A B C E I L M N O P R S T U W Y', down: 'CH Ć H Ń Ó Ś', left: 'Ł', right: 'SZ', zigzag_left: 'RZ Z', zigzag_down: 'Ź', loop: 'Ą Ż Ę', cross: 'CZ', arc_up: 'J', arc_down_left: 'K', up_curved: 'D', diagonal: 'F G',
  };
  it.each(Object.entries(groups))('%s', (type, letters) => {
    expect(seriesSeed.filter(s => s.motion.type === type).map(s => s.letter).sort()).toEqual(letters.split(' ').sort());
  });
  it('low i needs_review dokładnie Ź Ę K D F G; handshape M N U Y', () => {
    expect(seriesSeed.filter(s => s.motion.confidence === 'low').map(s => s.letter).sort()).toEqual(['Ź', 'Ę', 'K', 'D', 'F', 'G'].sort());
    for (const s of seriesSeed) expect(s.motion.needs_review).toBe(s.motion.confidence === 'low');
    expect(seriesSeed.filter(s => s.handshape_needs_review).map(s => s.letter)).toEqual(['M', 'N', 'U', 'Y']);
  });
  it('plate_note tylko dla rozbieżności z pkt 6', () => {
    expect(seriesSeed.filter(s => !!s.plate_note).map(s => s.letter).sort()).toEqual('Ą Ę D F G K RZ Z Ź Ż CZ M N U Y'.split(' ').sort());
    expect(sign('Ź').plate_note).toContain('pętlę ma Ż');
    expect(sign('K').plate_note).toContain('łuk w dół i w lewo');
  });
  it('każdy typ ma polską alternatywę; F i G różne kierunki', () => {
    for (const type of motionTypes) expect(motionDescriptions[type].length).toBeGreaterThan(20);
    expect(describeMotion(sign('F'))).toContain('w lewo w dół');
    expect(describeMotion(sign('G'))).toContain('w górę w prawo');
    expect(describeMotion(sign('G'))).toContain('być może dwukierunkowa');
  });
});

describe('prompty bez generowania mediów', () => {
  it.each(seriesSeed)('$letter: dosłowna reguła, ruch, scena, lektor, referencja', s => {
    const prompt = generatePrompt(s);
    expect(prompt).toContain(GLOBAL_RULE); expect(prompt).toContain(describeMotion(s));
    expect(prompt).toContain(s.scene); expect(prompt).toContain(`„${s.voiceover_pl}”`);
    expect(prompt).toContain(s.reference_image.file);
    if (s.motion.type === 'none') expect(prompt).toContain('dłoń pozostaje nieruchoma');
  });
  it.each(['scene', 'voiceover_pl', 'docx_handshape_text'] as const)('odmawia przy braku %s', field => {
    expect(() => generatePrompt({ ...sign(), [field]: null })).toThrow('brak');
    expect(() => generatePrompt({ ...sign(), [field]: '  ' })).toThrow('brak');
  });
  it('flaga dopuszcza podgląd, nie usuwa blokady', () => {
    const s = sign('Ź'); expect(generatePrompt(s)).toContain('PODGLĄD'); expect(canPromptReady(s).allowed).toBe(false);
  });
  it('eksportuje cały zestaw i wszystkie prompty, atomowo odrzuca brakujące dane', () => {
    expect(promptRows(filterSigns(seriesSeed, 6))).toHaveLength(6);
    expect(JSON.parse(exportPrompts(seriesSeed, 'json'))).toHaveLength(36);
    expect(exportPrompts(seriesSeed, 'csv')).toContain('id,letter,set,reference_image,preview_only,prompt');
    const incomplete = structuredClone(seriesSeed); incomplete[5].scene = null;
    expect(() => exportPrompts(incomplete, 'json')).toThrow();
  });
});

describe('statusy fail-closed', () => {
  it('pełny poprawny cykl oraz powrót do draft', () => {
    let s = sign(); s = nextStatus(s, 'prompt_ready');
    s.video.url = 'https://example.test/a.mp4'; s = nextStatus(s, 'generated');
    s.review = { matches_teacher_plate: true, checked_by: 'Test', notes: '' };
    s = nextStatus(s, 'reviewed'); s = nextStatus(s, 'published');
    expect(s.video.status).toBe('published');
    expect(nextStatus(s, 'draft').review.matches_teacher_plate).toBe(false);
  });
  it('blokuje nieprawidłowe przejście i generację bez wideo', () => {
    expect(() => nextStatus(sign(), 'published')).toThrow('Nieprawidłowe przejście');
    expect(() => nextStatus(nextStatus(sign(), 'prompt_ready'), 'generated')).toThrow('wideo');
  });
  it.each(['Ź', 'Ę', 'K', 'D', 'F', 'G', 'M', 'N', 'U', 'Y'])('%s: flagi blokują prompt_ready i published', letter => {
    const s = sign(letter); expect(canPromptReady(s).allowed).toBe(false); expect(canPublish(s).allowed).toBe(false);
    expect(() => nextStatus(s, 'prompt_ready')).toThrow('potwierdzenia');
  });
  it.each(['scene', 'voiceover_pl', 'docx_handshape_text'] as const)('brak %s blokuje oba statusy', field => {
    const s = publishable(); s[field] = null;
    expect(canPromptReady(s).allowed).toBe(false); expect(canPublish(s).allowed).toBe(false);
  });
  it('referencja, matches false, checked_by i URL blokują published', () => {
    expect(canPublish(publishable()).allowed).toBe(true);
    const noRef = publishable(); noRef.reference_image.file = ''; expect(canPublish(noRef).reasons.join()).toContain('referencyjnej');
    expect(() => generatePrompt(noRef)).toThrow('referencyjnej');
    const unchecked = publishable(); unchecked.review.matches_teacher_plate = false; expect(canPublish(unchecked).allowed).toBe(false);
    const unnamed = publishable(); unnamed.review.checked_by = '  '; expect(canPublish(unnamed).allowed).toBe(false);
    const noVideo = publishable(); noVideo.video.url = null; expect(canPublish(noVideo).allowed).toBe(false);
  });
  it('sprawdza invariant niezależnie od przejścia', () => {
    const s = publishable(); s.motion.needs_review = true; expect(statusInvariant(s).allowed).toBe(false);
    s.video.status = 'published'; expect(() => nextStatus(s, 'published')).toThrow('potwierdzenia');
    expect(transitionCheck(sign(), 'draft').allowed).toBe(true);
  });
});

describe('filtry i nauka bez filmów', () => {
  it('filtruje po zestawie i statusie łącznie', () => {
    const all = structuredClone(seriesSeed); all[0].video.status = 'prompt_ready';
    expect(filterSigns(all, 1, 'prompt_ready').map(s => s.letter)).toEqual(['A']);
    expect(filterSigns(all, 2, 'prompt_ready')).toHaveLength(0);
    expect(filterSigns(all, 'all', 'draft')).toHaveLength(35);
  });
  it('przechodzi kolejno wszystkie sześć zestawów mimo braku filmów', () => {
    const seq = learningSequence(seriesSeed); expect(seq.every(s => s.video.url === null)).toBe(true);
    let index = 0; const visited: string[] = [];
    for (let step = 0; step < 36; step++) { visited.push(seq[index].letter); index = nextLearningIndex(index, seq.length); }
    expect(visited).toEqual(expectedLetters); expect(index).toBe(35);
    expect(new Set(seq.map(s => s.set)).size).toBe(6);
    for (let set = 1; set <= 6; set++) expect(learningSequence(seriesSeed, set)).toHaveLength(6);
  });
});

describe('nadpisania localStorage', () => {
  function storage(raw: string | null = null) { return { getItem: () => raw, setItem: (_key: string, value: string) => { raw = value; } }; }
  it('scala tylko produkcyjne nadpisania i zachowuje seed', () => {
    const s = storage(); const all = structuredClone(seriesSeed); all[0].review.notes = 'Notatka';
    saveSeries(s, all); expect(s.getItem()).toContain('schema_version');
    expect(loadSeries(s).signs[0].review.notes).toBe('Notatka'); expect(seriesSeed[0].review.notes).toBe('');
    expect(SERIES_STORAGE_KEY).toBe('miga.series.v1');
  });
  it('odzyskuje seed przy uszkodzonym JSON, wersji i błędzie uprawnień', () => {
    for (const raw of ['{', '{}', '{"schema_version":2,"overrides":[]}']) expect(loadSeries(storage(raw)).error).not.toBe('');
    expect(loadSeries({ getItem: () => { throw new Error('denied'); }, setItem: () => {} }).signs).toHaveLength(36);
    expect(() => saveSeries({ getItem: () => null, setItem: () => { throw new Error('quota'); } }, seriesSeed)).toThrow('quota');
  });
  it('odrzuca obejście flag, zły status, nieznane id, duplikaty i zmiany scen', () => {
    const wrap = (overrides: unknown[]) => JSON.stringify({ schema_version: 1, overrides });
    expect(() => parseOverrides(wrap([{ id: 'a', scene: 'Wymyślona' }]))).toThrow();
    expect(() => parseOverrides(wrap([{ id: 'nieznany' }]))).toThrow();
    expect(() => parseOverrides(wrap([{ id: 'a' }, { id: 'a' }]))).toThrow();
    expect(() => parseOverrides(wrap([{ id: 'z-kreska', video: { status: 'prompt_ready', url: null, duration_s: null } }]))).toThrow();
    expect(() => parseOverrides(wrap([{ id: 'a', video: { status: 'published', url: null, duration_s: null } }]))).toThrow();
  });
  it('odrzuca niebezpieczne URL, dopuszcza HTTP(S) i lokalne ścieżki', () => {
    for (const value of ['javascript:alert(1)', 'data:text/html,x', '//evil.test/a', '/\\evil.test/a', 'plik.mp4', '']) expect(validVideoUrl(value)).toBe(false);
    for (const value of [null, '/wideo/a.mp4', 'https://example.test/a.mp4', 'http://127.0.0.1/a.mp4']) expect(validVideoUrl(value)).toBe(true);
  });
});

// Minimal stored ZIP fixture: no external library and no changes to project data.
function zipDocument(xml: string) {
  const name = Buffer.from('word/document.xml'); const data = Buffer.from(xml);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46); central.writeUInt32LE(0x02014b50); central.writeUInt32LE(data.length, 20); central.writeUInt32LE(data.length, 24); central.writeUInt16LE(name.length, 28);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(central.length + name.length, 12); end.writeUInt32LE(local.length + name.length + data.length, 16);
  return Buffer.concat([local, name, data, central, name, end]);
}
describe('import DOCX', () => {
  it('brak pliku → kod 1 bez zapisu', () => {
    const before = readFileSync('src/modules/series/data/series.seed.json', 'utf8');
    const result = spawnSync(process.execPath, ['scripts/import-series.mjs', '__nie_istnieje__.docx'], { encoding: 'utf8' });
    expect(result.status).toBe(1); expect(readFileSync('src/modules/series/data/series.seed.json', 'utf8')).toBe(before);
  });
  it('sztuczny ZIP z jednym wpisem → kod 1 i seed bez zmian', () => {
    const dir = mkdtempSync(join(tmpdir(), 'miga-docx-'));
    try {
      const file = join(dir, 'partial.docx');
      const xml = '<w:document><w:body>' + ['A – Auto', 'Ruch dłoni: Tekst testowy.', 'Scena: Scena testowa.', 'Głos: „Lektor testowy.”'].map(text => `<w:p><w:r><w:t>${text}</w:t></w:r></w:p>`).join('') + '</w:body></w:document>';
      writeFileSync(file, zipDocument(xml));
      const before = readFileSync('src/modules/series/data/series.seed.json', 'utf8');
      const result = spawnSync(process.execPath, ['scripts/import-series.mjs', file], { encoding: 'utf8' });
      expect(result.status).toBe(1); expect(result.stderr).toContain('36');
      expect(readFileSync('src/modules/series/data/series.seed.json', 'utf8')).toBe(before);
    } finally { rmSync(dir, { recursive: true }); }
  });
  it('zaimportowany tekst pozostaje przypisany właściwym Ź i Ż', () => {
    expect(sign('Ź').scene).toBe('Woda wypływa ze źródła w lesie.');
    expect(sign('Ż').scene).toBe('Żaba siedzi na liściu przy stawie.');
    expect(sign('Ź').voiceover_pl).toBe('Ź jak źródło! Zostań źródłem wiedzy dla innych!');
    expect(sign('A').voiceover_pl).toBe('A jak auto! Poznaj pierwszy znak i rozpocznij przygodę z językiem migowym!');
  });
});

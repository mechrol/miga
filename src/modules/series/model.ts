import rawSeed from './data/series.seed.json';

export const statuses = ['draft', 'prompt_ready', 'generated', 'reviewed', 'published'] as const;
export type VideoStatus = typeof statuses[number];
export const motionTypes = ['none', 'down', 'left', 'right', 'zigzag_left', 'zigzag_down', 'loop', 'cross', 'arc_up', 'arc_down_left', 'up_curved', 'diagonal'] as const;
export type MotionType = typeof motionTypes[number];
export interface SeriesSign {
  schema_version: 1;
  id: string;
  set: number;
  order: number;
  letter: string;
  keyword: string;
  docx_handshape_text: string | null;
  motion: { type: MotionType; confidence: 'high' | 'low'; needs_review: boolean };
  handshape_needs_review: boolean;
  plate_note: string;
  scene: string | null;
  voiceover_pl: string | null;
  reference_image: { file: string | null; crop: { row: number; col: number }; attribution: string };
  video: { status: VideoStatus; url: string | null; duration_s: number | null };
  review: { matches_teacher_plate: boolean; checked_by: string | null; notes: string };
}

export const expectedLetters = 'A Ą B C CH CZ Ć D E Ę F G H I J K L Ł M N Ń O Ó P R RZ S SZ Ś T U W Y Z Ź Ż'.split(' ');
export const expectedKeywords = 'Auto Pąk Bułka Cukier Chleb Czapka Ćwiczenia Dom Ekran Gęś Fotel Góra Herbata Igła Jabłko Kawa Lampa Łódź Mama Nos Koń Oko Ósemka Piłka Rower Rzeka Serce Szalik Światło Telefon Ucho Woda Yeti Zegar Źródło Żaba'.split(' ');
export const expectedFiles = 'a a-ogonek b c ch cz c-kreska d e e-ogonek f g h i j k l l-kreska m n n-kreska o o-kreska p r rz s sz s-kreska t u w y z z-kreska z-kropka'.split(' ');
export const nonempty = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
const nullableText = (value: unknown) => value === null || typeof value === 'string';
export function validVideoUrl(value: unknown): value is string | null {
  if (value === null) return true;
  if (!nonempty(value)) return false;
  if (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) return true;
  try { return ['https:', 'http:'].includes(new URL(value).protocol); } catch { return false; }
}
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

export function parseSign(value: unknown): SeriesSign {
  if (!object(value)) throw new Error('Nieprawidłowy rekord serii.');
  const { motion, reference_image: reference, video, review } = value;
  if (value.schema_version !== 1 || !nonempty(value.id) || !nonempty(value.letter) || !nonempty(value.keyword)
    || !Number.isInteger(value.set) || Number(value.set) < 1 || Number(value.set) > 6
    || !Number.isInteger(value.order) || Number(value.order) < 1 || Number(value.order) > 36
    || !nullableText(value.scene) || !nullableText(value.voiceover_pl) || !nullableText(value.docx_handshape_text)
    || typeof value.plate_note !== 'string' || typeof value.handshape_needs_review !== 'boolean'
    || !object(motion) || !motionTypes.includes(motion.type as MotionType) || !['high', 'low'].includes(String(motion.confidence)) || typeof motion.needs_review !== 'boolean'
    || (motion.confidence === 'low' && !motion.needs_review)
    || !object(reference) || !nullableText(reference.file) || !nonempty(reference.attribution) || !object(reference.crop)
    || !Number.isInteger(reference.crop.row) || Number(reference.crop.row) < 1 || Number(reference.crop.row) > 6
    || !Number.isInteger(reference.crop.col) || Number(reference.crop.col) < 1 || Number(reference.crop.col) > 6
    || !object(video) || !statuses.includes(video.status as VideoStatus) || !validVideoUrl(video.url)
    || !(video.duration_s === null || typeof video.duration_s === 'number' && Number.isFinite(video.duration_s) && video.duration_s > 0)
    || !object(review) || typeof review.matches_teacher_plate !== 'boolean' || !nullableText(review.checked_by) || typeof review.notes !== 'string') throw new Error(`Nieprawidłowe pola rekordu ${String(value.id)}.`);
  return structuredClone(value) as unknown as SeriesSign;
}

export function parseSeed(value: unknown): SeriesSign[] {
  if (!Array.isArray(value) || value.length !== 36) throw new Error('Seed musi zawierać dokładnie 36 znaków.');
  const records = value.map(parseSign);
  if (new Set(records.map(r => r.id)).size !== 36) throw new Error('Powtórzone id w seedzie.');
  records.forEach((r, i) => {
    if (r.letter !== expectedLetters[i] || r.keyword !== expectedKeywords[i] || r.id !== expectedFiles[i]
      || r.order !== i + 1 || r.set !== Math.floor(i / 6) + 1
      || r.reference_image.crop.row !== r.set || r.reference_image.crop.col !== i % 6 + 1
      || r.reference_image.file !== `/alphabet/${expectedFiles[i]}.png`) throw new Error(`Niezgodna kolejność, słowo lub referencja w pozycji ${i + 1}.`);
  });
  return records;
}
export const seriesSeed = parseSeed(rawSeed);

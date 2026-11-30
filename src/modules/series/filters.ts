import type { SeriesSign, VideoStatus } from './model';

export function filterSigns(signs: SeriesSign[], set: number | 'all' = 'all', status: VideoStatus | 'all' = 'all') {
  return signs.filter(sign => (set === 'all' || sign.set === set) && (status === 'all' || sign.video.status === status));
}
export function learningSequence(signs: SeriesSign[], set?: number) {
  return signs.filter(sign => set === undefined || sign.set === set).sort((a, b) => a.order - b.order);
}
export function nextLearningIndex(index: number, total: number) { return Math.min(index + 1, Math.max(0, total - 1)); }

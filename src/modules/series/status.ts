import { nonempty, statuses, type SeriesSign, type VideoStatus } from './model';

export interface StatusCheck { allowed: boolean; reasons: string[] }
const check = (reasons: string[]): StatusCheck => ({ allowed: !reasons.length, reasons });
export function canPromptReady(sign: SeriesSign): StatusCheck {
  const reasons: string[] = [];
  if (!nonempty(sign.scene)) reasons.push('Brak sceny z dokumentu DOCX.');
  if (!nonempty(sign.voiceover_pl)) reasons.push('Brak tekstu lektora z dokumentu DOCX.');
  if (!nonempty(sign.docx_handshape_text)) reasons.push('Brak tekstu „Ruch dłoni” z dokumentu DOCX.');
  if (sign.motion.needs_review) reasons.push('Opis ruchu wymaga potwierdzenia nauczyciela (needs_review).');
  if (sign.handshape_needs_review) reasons.push('Kształt dłoni wymaga potwierdzenia nauczyciela (handshape_needs_review).');
  return check(reasons);
}
export function canPublish(sign: SeriesSign): StatusCheck {
  const reasons = [...canPromptReady(sign).reasons];
  if (!nonempty(sign.reference_image.file)) reasons.push('Brak grafiki referencyjnej.');
  if (!sign.review.matches_teacher_plate) reasons.push('Potwierdź zgodność wideo z tablicą nauczyciela.');
  if (!nonempty(sign.review.checked_by)) reasons.push('Podaj osobę sprawdzającą (checked_by).');
  if (!nonempty(sign.video.url)) reasons.push('Brak pliku lub URL wideo.');
  return check(reasons);
}
export function transitionCheck(sign: SeriesSign, target: VideoStatus): StatusCheck {
  const from = statuses.indexOf(sign.video.status);
  const to = statuses.indexOf(target);
  if (target === sign.video.status) return statusInvariant(sign);
  // Returning to draft explicitly invalidates previous production approval.
  if (target === 'draft') return check([]);
  if (to !== from + 1) return check(['Nieprawidłowe przejście: przechodź kolejno draft → prompt_ready → generated → reviewed → published lub wróć do draft.']);
  if (target === 'prompt_ready') return canPromptReady(sign);
  if (target === 'published' || target === 'reviewed') return canPublish(sign);
  return check([...canPromptReady(sign).reasons, ...(!nonempty(sign.video.url) ? ['Brak pliku lub URL wideo.'] : [])]);
}
export function nextStatus(sign: SeriesSign, target: VideoStatus): SeriesSign {
  const result = transitionCheck(sign, target);
  if (!result.allowed) throw new Error(result.reasons.join(' '));
  return { ...sign, video: { ...sign.video, status: target }, review: target === 'draft' ? { ...sign.review, matches_teacher_plate: false } : sign.review };
}
// Validate restored records and invalidate approvals after production edits.
export function statusInvariant(sign: SeriesSign): StatusCheck {
  if (sign.video.status === 'draft') return check([]);
  if (sign.video.status === 'published' || sign.video.status === 'reviewed') return canPublish(sign);
  return check([...canPromptReady(sign).reasons, ...(sign.video.status === 'generated' && !nonempty(sign.video.url) ? ['Brak pliku lub URL wideo.'] : [])]);
}

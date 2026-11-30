import type { MotionType, SeriesSign } from './model';

export const motionDescriptions: Record<MotionType, string> = {
  none: 'Brak strzałki ruchu: dłoń pozostaje nieruchoma.',
  down: 'Strzałka w dół: krótki ruch całej dłoni pionowo w dół, bez zmiany układu palców.',
  left: 'Strzałka w lewo: ruch całej dłoni poziomo w lewo, bez zmiany układu palców.',
  right: 'Strzałka w prawo: ruch całej dłoni poziomo w prawo, bez zmiany układu palców.',
  zigzag_left: 'Zygzak w lewo: przesuń dłoń zygzakiem w lewo, zachowując układ palców.',
  zigzag_down: 'Krótki zygzak w dół: przesuń dłoń zygzakiem w dół, zachowując układ palców. Odczyt wymaga potwierdzenia nauczyciela.',
  loop: 'Pętla / zakrzywiona strzałka: wykonaj dłonią ruch po pętli pokazanej na grafice, bez zmiany układu palców.',
  cross: 'Dwie skrzyżowane strzałki po przekątnej: ruch według obu skrzyżowanych kierunków na grafice, bez zmiany układu palców.',
  arc_up: 'Łuk w górę wzdłuż palca: wykonaj ruch po łuku ku górze zgodnie z grafiką, bez zmiany układu palców.',
  arc_down_left: 'Łuk w dół i w lewo: przesuń dłoń po łuku w dół i w lewo. Odczyt wymaga potwierdzenia nauczyciela.',
  up_curved: 'Strzałka w górę z haczykiem: przesuń dłoń w górę po zakrzywionym torze pokazanym na grafice. Odczyt wymaga potwierdzenia nauczyciela.',
  diagonal: 'Strzałka po przekątnej: ruch dłoni zgodny z kierunkiem na grafice, bez zmiany układu palców. Odczyt wymaga potwierdzenia nauczyciela.',
};
export function describeMotion(sign: SeriesSign): string {
  if (sign.motion.type === 'diagonal' && sign.letter === 'F') return `${motionDescriptions.diagonal} F: strzałka w lewo w dół.`;
  if (sign.motion.type === 'diagonal' && sign.letter === 'G') return `${motionDescriptions.diagonal} G: strzałka w górę w prawo, być może dwukierunkowa; nie ustalono jednoznacznie.`;
  return motionDescriptions[sign.motion.type];
}

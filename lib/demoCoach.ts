import { donateCandidates, sortUseFirst, storageTip, todayIso, firstUseLine } from './shelf';
import type { CoachKind, CoachResult, ShelfItem } from './types';
/**
 * On-device DEMO coach. Used when no backend is reachable, and always
 * labelled DEMO in the UI. Plain words, general guidance only.
 */
export function demoCoach(kind: CoachKind, items: ShelfItem[], note: string): CoachResult {
  const today = todayIso();
  const active = sortUseFirst(items, today);
  const extra = note.trim() ? ` You said: "${note.trim()}".` : '';
  if (!active.length) {
    return {
      message: 'Your shelf is empty right now. Add the first item with its package date and I will sort what to use first.' + extra,
      tips: [
        'Start with the fridge door, where forgotten food hides.',
        'Copy the date exactly as printed on the package.',
        'General guidance only. When in doubt, throw it out.',
      ],
      source: 'demo',
    };
  }
  if (kind === 'donate') {
    const candidates = donateCandidates(items, today);
    if (!candidates.length) {
      return {
        message: 'Nothing is in the donate window right now. The window is unopened shelf stable pantry food with 3 to 30 days left, enough time for a food bank to pass it on.' + extra,
        tips: [
          'Check the back of the pantry for sealed cans and packets.',
          'Donate before the last week so the food can still be used.',
          'Never donate opened or expired food.',
        ],
        source: 'demo',
      };
    }
    const names = candidates.map((i) => i.name).join(', ');
    return {
      message: `${candidates.length} item${candidates.length === 1 ? ' is' : 's are'} in the donate window: ${names}. Each one is unopened pantry food with enough days left for someone else to use it well.` + extra,
      tips: [
        'Check the package is sealed and undamaged before donating.',
        'Drop it off this week, while the window is open.',
        'Mark it donated here so your waste saved counter grows.',
      ],
      source: 'demo',
    };
  }
  if (kind === 'storage') {
    const first = active[0];
    return {
      message: `Start with ${first.name}. ${storageTip(first)} Most food waste is forgotten food, so a visible front row beats a perfect system.` + extra,
      tips: active.slice(0, 3).map((i) => `${i.name}: ${storageTip(i)}`),
      source: 'demo',
    };
  }
  const first = active[0];
  const second = active[1];
  return {
    message:
      `${firstUseLine(first, today)}` +
      (second ? ` After that, ${firstUseLine(second, today).charAt(0).toLowerCase()}${firstUseLine(second, today).slice(1)}` : '') +
      ` A visible countdown turns waste into dinner.` + extra,
    tips: [
      'Cook or use the top of the list first, every time.',
      'Move anything in the use today band to the front row now.',
      'General guidance only. Follow package dates, and when in doubt, throw it out.',
    ],
    source: 'demo',
  };
}
export function demoAnswer(question: string, items: ShelfItem[]): string {
  return demoCoach('use-first', items, question).message;
}

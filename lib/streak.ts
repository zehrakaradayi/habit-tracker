import { addDaysToKey, isNextDayKey, todayKey } from './date';
import { StreakStore, StreakSummary } from './types';

/**
 * Derives current + best streak from the set of days that had >=1 completion.
 * Recomputing from the raw day set (instead of incrementing counters on every
 * event) keeps undo and app-restart edge cases correct by construction:
 * a streak is only ever "current" if its last day is today or yesterday.
 */
export function computeStreak(store: StreakStore): StreakSummary {
  const days = Object.keys(store).filter((key) => store[key] > 0).sort();

  if (days.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  let best = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    run = isNextDayKey(days[i - 1], days[i]) ? run + 1 : 1;
    best = Math.max(best, run);
  }

  const today = todayKey();
  const yesterday = addDaysToKey(today, -1);
  const lastDay = days[days.length - 1];

  let current = 0;
  if (lastDay === today || lastDay === yesterday) {
    current = 1;
    for (let i = days.length - 1; i > 0; i--) {
      if (isNextDayKey(days[i - 1], days[i])) {
        current++;
      } else {
        break;
      }
    }
  }

  return { currentStreak: current, bestStreak: Math.max(best, current) };
}

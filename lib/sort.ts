import { priorityOrder } from './priority';
import { Goal } from './types';

export type SortMode = 'deadline' | 'priority';

export function sortGoals(list: Goal[], mode: SortMode): Goal[] {
  return [...list].sort((a, b) => {
    if (mode === 'priority') {
      const diff = priorityOrder(a.priority ?? 'medium') - priorityOrder(b.priority ?? 'medium');
      if (diff !== 0) return diff;
    }
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });
}

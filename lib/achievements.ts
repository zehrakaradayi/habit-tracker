export type AchievementKind = 'streak' | 'completed';

export interface AchievementDef {
  id: string;
  threshold: number;
  kind: AchievementKind;
  label: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'streak-3', threshold: 3, kind: 'streak', label: '3 Günlük Seri' },
  { id: 'streak-7', threshold: 7, kind: 'streak', label: '7 Günlük Seri' },
  { id: 'streak-14', threshold: 14, kind: 'streak', label: '14 Günlük Seri' },
  { id: 'streak-30', threshold: 30, kind: 'streak', label: '30 Günlük Seri' },
  { id: 'streak-100', threshold: 100, kind: 'streak', label: '100 Günlük Seri' },
  { id: 'completed-5', threshold: 5, kind: 'completed', label: '5 Hedef Tamamlandı' },
  { id: 'completed-10', threshold: 10, kind: 'completed', label: '10 Hedef Tamamlandı' },
  { id: 'completed-25', threshold: 25, kind: 'completed', label: '25 Hedef Tamamlandı' },
  { id: 'completed-50', threshold: 50, kind: 'completed', label: '50 Hedef Tamamlandı' },
  { id: 'completed-100', threshold: 100, kind: 'completed', label: '100 Hedef Tamamlandı' },
];

export function isAchievementUnlocked(
  def: AchievementDef,
  bestStreak: number,
  completedCount: number
): boolean {
  return def.kind === 'streak' ? bestStreak >= def.threshold : completedCount >= def.threshold;
}

/** Achievements that flip from locked to unlocked between a before/after snapshot. */
export function findNewlyUnlocked(
  beforeBestStreak: number,
  beforeCompletedCount: number,
  afterBestStreak: number,
  afterCompletedCount: number
): AchievementDef[] {
  return ACHIEVEMENTS.filter((def) => {
    const was = isAchievementUnlocked(def, beforeBestStreak, beforeCompletedCount);
    const now = isAchievementUnlocked(def, afterBestStreak, afterCompletedCount);
    return !was && now;
  });
}

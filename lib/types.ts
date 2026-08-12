export type GoalStatus = 'active' | 'completed';

export interface Goal {
  id: string;
  title: string;
  description: string | null;
  /** ISO datetime string */
  deadline: string;
  /** null = no reminder set for this goal */
  reminderDaysBefore: number | null;
  /** expo-notifications identifier for the scheduled reminder, if any */
  notificationId: string | null;
  status: GoalStatus;
  /** ISO datetime string */
  createdAt: string;
  /** ISO datetime string, set when marked completed */
  completedAt: string | null;
  /** YYYY-MM-DD local day key the goal was completed on, used to keep streak counts consistent on undo */
  completedDateKey: string | null;
}

export interface GoalInput {
  title: string;
  description: string | null;
  deadline: string;
  reminderDaysBefore: number | null;
}

/** Number of goals completed on a given local day, keyed by YYYY-MM-DD */
export type StreakStore = Record<string, number>;

export interface StreakSummary {
  currentStreak: number;
  bestStreak: number;
}

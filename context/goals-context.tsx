import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { todayKey } from '@/lib/date';
import {
  applyQuietHours,
  cancelGoalReminder,
  computeReminderDate,
  ensureAndroidChannel,
  getPermissionState,
  PermissionState,
  requestPermission,
  scheduleGoalReminder,
  scheduleOneOffNotification,
} from '@/lib/notifications';
import {
  DEFAULT_EVENING_REMINDER,
  DEFAULT_QUIET_HOURS,
  loadEveningReminderSettings,
  loadEveningReminderState,
  loadGoals,
  loadQuietHours,
  loadStreakStore,
  saveEveningReminderSettings,
  saveEveningReminderState,
  saveGoals,
  saveQuietHours,
  saveStreakStore,
} from '@/lib/storage';
import { computeStreak } from '@/lib/streak';
import { EveningReminderSettings, Goal, GoalInput, QuietHoursSettings, StreakSummary } from '@/lib/types';

function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

interface CompleteGoalResult {
  isNewBest: boolean;
  bestStreak: number;
}

interface GoalsContextValue {
  goals: Goal[];
  isLoading: boolean;
  streak: StreakSummary;
  /** Number of goals completed on each local day (YYYY-MM-DD), for heatmaps/stats. */
  completionsByDate: Record<string, number>;
  permissionState: PermissionState;
  eveningReminder: EveningReminderSettings;
  quietHours: QuietHoursSettings;
  addGoal: (input: GoalInput) => Promise<Goal>;
  updateGoal: (id: string, input: GoalInput) => Promise<void>;
  deleteGoal: (id: string) => Promise<Goal | null>;
  deleteGoals: (ids: string[]) => Promise<Goal[]>;
  restoreGoal: (goal: Goal) => Promise<void>;
  restoreGoals: (goals: Goal[]) => Promise<void>;
  completeGoal: (id: string) => Promise<CompleteGoalResult>;
  completeGoals: (ids: string[]) => Promise<void>;
  undoComplete: (id: string) => Promise<void>;
  undoCompletes: (ids: string[]) => Promise<void>;
  requestNotificationPermission: () => Promise<PermissionState>;
  refreshPermissionState: () => Promise<void>;
  updateEveningReminder: (next: EveningReminderSettings) => Promise<void>;
  updateQuietHours: (next: QuietHoursSettings) => Promise<void>;
  /** True if a reminder at (deadline - daysBefore) would already be in the past. */
  isReminderInPast: (deadline: string, daysBefore: number) => boolean;
}

const GoalsContext = createContext<GoalsContextValue | null>(null);

export function GoalsProvider({ children }: { children: React.ReactNode }) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [streakStore, setStreakStore] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [permissionState, setPermissionState] = useState<PermissionState>('undetermined');
  const [eveningReminder, setEveningReminder] = useState<EveningReminderSettings>(DEFAULT_EVENING_REMINDER);
  const [quietHours, setQuietHours] = useState<QuietHoursSettings>(DEFAULT_QUIET_HOURS);

  useEffect(() => {
    (async () => {
      await ensureAndroidChannel();
      const [loadedGoals, loadedStreak, permission, loadedEveningReminder, loadedQuietHours] = await Promise.all([
        loadGoals(),
        loadStreakStore(),
        getPermissionState(),
        loadEveningReminderSettings(),
        loadQuietHours(),
      ]);
      setGoals(loadedGoals);
      setStreakStore(loadedStreak);
      setPermissionState(permission);
      setEveningReminder(loadedEveningReminder);
      setQuietHours(loadedQuietHours);
      setIsLoading(false);
    })();
  }, []);

  const persistGoals = useCallback(async (next: Goal[]) => {
    setGoals(next);
    await saveGoals(next);
  }, []);

  const persistStreak = useCallback(async (next: Record<string, number>) => {
    setStreakStore(next);
    await saveStreakStore(next);
  }, []);

  const isReminderInPast = useCallback((deadline: string, daysBefore: number) => {
    return computeReminderDate(deadline, daysBefore).getTime() <= Date.now();
  }, []);

  const addGoal = useCallback(
    async (input: GoalInput) => {
      const id = generateId();
      const notificationId = await scheduleGoalReminder({
        id,
        title: input.title,
        deadline: input.deadline,
        reminderDaysBefore: input.reminderDaysBefore,
        quietHours,
      });
      const goal: Goal = {
        id,
        title: input.title,
        description: input.description,
        deadline: input.deadline,
        reminderDaysBefore: input.reminderDaysBefore,
        notificationId,
        status: 'active',
        createdAt: new Date().toISOString(),
        completedAt: null,
        completedDateKey: null,
        priority: input.priority,
        category: input.category,
      };
      await persistGoals([goal, ...goals]);
      return goal;
    },
    [goals, quietHours, persistGoals]
  );

  const updateGoal = useCallback(
    async (id: string, input: GoalInput) => {
      const existing = goals.find((g) => g.id === id);
      if (!existing) return;

      await cancelGoalReminder(existing.notificationId);
      const notificationId = await scheduleGoalReminder({
        id,
        title: input.title,
        deadline: input.deadline,
        reminderDaysBefore: input.reminderDaysBefore,
        quietHours,
      });

      const next = goals.map((g) =>
        g.id === id
          ? {
              ...g,
              title: input.title,
              description: input.description,
              deadline: input.deadline,
              reminderDaysBefore: input.reminderDaysBefore,
              notificationId,
              priority: input.priority,
              category: input.category,
            }
          : g
      );
      await persistGoals(next);
    },
    [goals, quietHours, persistGoals]
  );

  const deleteGoal = useCallback(
    async (id: string): Promise<Goal | null> => {
      const existing = goals.find((g) => g.id === id);
      if (!existing) return null;
      await cancelGoalReminder(existing.notificationId);
      await persistGoals(goals.filter((g) => g.id !== id));
      return existing;
    },
    [goals, persistGoals]
  );

  const restoreGoal = useCallback(
    async (goal: Goal) => {
      const notificationId = await scheduleGoalReminder({
        id: goal.id,
        title: goal.title,
        deadline: goal.deadline,
        reminderDaysBefore: goal.reminderDaysBefore,
        quietHours,
      });
      await persistGoals([{ ...goal, notificationId }, ...goals]);
    },
    [goals, quietHours, persistGoals]
  );

  /**
   * Bulk variants loop over a local working copy and persist once at the
   * end, instead of calling the single-item actions in a row — those close
   * over the render's `goals`/`streakStore` snapshot, so repeated calls
   * within one handler would each overwrite state from the same stale
   * snapshot rather than compounding.
   */
  const deleteGoals = useCallback(
    async (ids: string[]): Promise<Goal[]> => {
      const idSet = new Set(ids);
      const toDelete = goals.filter((g) => idSet.has(g.id));
      await Promise.all(toDelete.map((g) => cancelGoalReminder(g.notificationId)));
      await persistGoals(goals.filter((g) => !idSet.has(g.id)));
      return toDelete;
    },
    [goals, persistGoals]
  );

  const restoreGoals = useCallback(
    async (goalsToRestore: Goal[]) => {
      let working = goals;
      for (const g of goalsToRestore) {
        const notificationId = await scheduleGoalReminder({
          id: g.id,
          title: g.title,
          deadline: g.deadline,
          reminderDaysBefore: g.reminderDaysBefore,
          quietHours,
        });
        working = [{ ...g, notificationId }, ...working];
      }
      await persistGoals(working);
    },
    [goals, quietHours, persistGoals]
  );

  const completeGoals = useCallback(
    async (ids: string[]) => {
      const dateKey = todayKey();
      let working = goals;
      let workingStreak = streakStore;

      for (const id of ids) {
        const existing = working.find((g) => g.id === id);
        if (!existing || existing.status === 'completed') continue;
        await cancelGoalReminder(existing.notificationId);
        working = working.map((g) =>
          g.id === id
            ? {
                ...g,
                status: 'completed' as const,
                completedAt: new Date().toISOString(),
                completedDateKey: dateKey,
                notificationId: null,
              }
            : g
        );
        workingStreak = { ...workingStreak, [dateKey]: (workingStreak[dateKey] ?? 0) + 1 };
      }

      await persistGoals(working);
      await persistStreak(workingStreak);
    },
    [goals, streakStore, persistGoals, persistStreak]
  );

  const completeGoal = useCallback(
    async (id: string): Promise<CompleteGoalResult> => {
      const existing = goals.find((g) => g.id === id);
      if (!existing || existing.status === 'completed') {
        return { isNewBest: false, bestStreak: computeStreak(streakStore).bestStreak };
      }

      await cancelGoalReminder(existing.notificationId);
      const dateKey = todayKey();

      const next = goals.map((g) =>
        g.id === id
          ? {
              ...g,
              status: 'completed' as const,
              completedAt: new Date().toISOString(),
              completedDateKey: dateKey,
              notificationId: null,
            }
          : g
      );
      await persistGoals(next);

      const prevBest = computeStreak(streakStore).bestStreak;
      const nextStreakStore = { ...streakStore, [dateKey]: (streakStore[dateKey] ?? 0) + 1 };
      await persistStreak(nextStreakStore);
      const newBest = computeStreak(nextStreakStore).bestStreak;

      return { isNewBest: newBest > prevBest && newBest >= 2, bestStreak: newBest };
    },
    [goals, streakStore, persistGoals, persistStreak]
  );

  const undoComplete = useCallback(
    async (id: string) => {
      const existing = goals.find((g) => g.id === id);
      if (!existing || existing.status !== 'completed' || !existing.completedDateKey) return;

      const dateKey = existing.completedDateKey;
      const nextCount = Math.max(0, (streakStore[dateKey] ?? 0) - 1);
      const nextStreakStore = { ...streakStore };
      if (nextCount === 0) {
        delete nextStreakStore[dateKey];
      } else {
        nextStreakStore[dateKey] = nextCount;
      }

      const notificationId = await scheduleGoalReminder({
        id,
        title: existing.title,
        deadline: existing.deadline,
        reminderDaysBefore: existing.reminderDaysBefore,
        quietHours,
      });

      const next = goals.map((g) =>
        g.id === id
          ? {
              ...g,
              status: 'active' as const,
              completedAt: null,
              completedDateKey: null,
              notificationId,
            }
          : g
      );
      await persistGoals(next);
      await persistStreak(nextStreakStore);
    },
    [goals, streakStore, quietHours, persistGoals, persistStreak]
  );

  const undoCompletes = useCallback(
    async (ids: string[]) => {
      let working = goals;
      let workingStreak = streakStore;

      for (const id of ids) {
        const existing = working.find((g) => g.id === id);
        if (!existing || existing.status !== 'completed' || !existing.completedDateKey) continue;

        const dateKey = existing.completedDateKey;
        const nextCount = Math.max(0, (workingStreak[dateKey] ?? 0) - 1);
        workingStreak = { ...workingStreak };
        if (nextCount === 0) {
          delete workingStreak[dateKey];
        } else {
          workingStreak[dateKey] = nextCount;
        }

        const notificationId = await scheduleGoalReminder({
          id,
          title: existing.title,
          deadline: existing.deadline,
          reminderDaysBefore: existing.reminderDaysBefore,
          quietHours,
        });

        working = working.map((g) =>
          g.id === id
            ? { ...g, status: 'active' as const, completedAt: null, completedDateKey: null, notificationId }
            : g
        );
      }

      await persistGoals(working);
      await persistStreak(workingStreak);
    },
    [goals, streakStore, quietHours, persistGoals, persistStreak]
  );

  const requestNotificationPermission = useCallback(async () => {
    const status = await requestPermission();
    setPermissionState(status);
    return status;
  }, []);

  const refreshPermissionState = useCallback(async () => {
    setPermissionState(await getPermissionState());
  }, []);

  const updateQuietHours = useCallback(async (next: QuietHoursSettings) => {
    setQuietHours(next);
    await saveQuietHours(next);
  }, []);

  const updateEveningReminder = useCallback(async (next: EveningReminderSettings) => {
    setEveningReminder(next);
    await saveEveningReminderSettings(next);
    if (!next.enabled) {
      const state = await loadEveningReminderState();
      if (state?.notificationId) await cancelGoalReminder(state.notificationId);
      await saveEveningReminderState({ dateKey: '', notificationId: null });
    }
  }, []);

  const syncEveningReminder = useCallback(async () => {
    if (!eveningReminder.enabled) return;

    const today = todayKey();
    const completedToday = (streakStore[today] ?? 0) > 0;
    const state = await loadEveningReminderState();

    if (completedToday) {
      if (state?.dateKey === today && state.notificationId) {
        await cancelGoalReminder(state.notificationId);
        await saveEveningReminderState({ dateKey: today, notificationId: null });
      }
      return;
    }

    if (state?.dateKey === today) return;

    let reminderDate = new Date();
    reminderDate.setHours(eveningReminder.hour, eveningReminder.minute, 0, 0);
    if (reminderDate.getTime() <= Date.now()) return;
    reminderDate = applyQuietHours(reminderDate, quietHours);

    const notificationId = await scheduleOneOffNotification(
      reminderDate,
      'Streakini koru! 🔥',
      'Bugün henüz bir hedef tamamlamadın.'
    );
    await saveEveningReminderState({ dateKey: today, notificationId });
  }, [eveningReminder, streakStore, quietHours]);

  useEffect(() => {
    syncEveningReminder();
  }, [syncEveningReminder]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        getPermissionState().then(setPermissionState);
        syncEveningReminder();
      }
    });
    return () => sub.remove();
  }, [syncEveningReminder]);

  const streak = useMemo(() => computeStreak(streakStore), [streakStore]);

  const value: GoalsContextValue = {
    goals,
    isLoading,
    streak,
    completionsByDate: streakStore,
    permissionState,
    eveningReminder,
    quietHours,
    addGoal,
    updateGoal,
    deleteGoal,
    deleteGoals,
    restoreGoal,
    restoreGoals,
    completeGoal,
    completeGoals,
    undoComplete,
    undoCompletes,
    requestNotificationPermission,
    refreshPermissionState,
    updateEveningReminder,
    updateQuietHours,
    isReminderInPast,
  };

  return <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>;
}

export function useGoals() {
  const ctx = useContext(GoalsContext);
  if (!ctx) throw new Error('useGoals must be used within a GoalsProvider');
  return ctx;
}

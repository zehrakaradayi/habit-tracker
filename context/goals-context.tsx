import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { todayKey } from '@/lib/date';
import {
  cancelGoalReminder,
  computeReminderDate,
  ensureAndroidChannel,
  getPermissionState,
  PermissionState,
  requestPermission,
  scheduleGoalReminder,
} from '@/lib/notifications';
import { loadGoals, loadStreakStore, saveGoals, saveStreakStore } from '@/lib/storage';
import { computeStreak } from '@/lib/streak';
import { Goal, GoalInput, StreakSummary } from '@/lib/types';

function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

interface GoalsContextValue {
  goals: Goal[];
  isLoading: boolean;
  streak: StreakSummary;
  permissionState: PermissionState;
  addGoal: (input: GoalInput) => Promise<Goal>;
  updateGoal: (id: string, input: GoalInput) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  completeGoal: (id: string) => Promise<void>;
  undoComplete: (id: string) => Promise<void>;
  requestNotificationPermission: () => Promise<PermissionState>;
  refreshPermissionState: () => Promise<void>;
  /** True if a reminder at (deadline - daysBefore) would already be in the past. */
  isReminderInPast: (deadline: string, daysBefore: number) => boolean;
}

const GoalsContext = createContext<GoalsContextValue | null>(null);

export function GoalsProvider({ children }: { children: React.ReactNode }) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [streakStore, setStreakStore] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [permissionState, setPermissionState] = useState<PermissionState>('undetermined');

  useEffect(() => {
    (async () => {
      await ensureAndroidChannel();
      const [loadedGoals, loadedStreak, permission] = await Promise.all([
        loadGoals(),
        loadStreakStore(),
        getPermissionState(),
      ]);
      setGoals(loadedGoals);
      setStreakStore(loadedStreak);
      setPermissionState(permission);
      setIsLoading(false);
    })();
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        getPermissionState().then(setPermissionState);
      }
    });
    return () => sub.remove();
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
      };
      await persistGoals([goal, ...goals]);
      return goal;
    },
    [goals, persistGoals]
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
            }
          : g
      );
      await persistGoals(next);
    },
    [goals, persistGoals]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      const existing = goals.find((g) => g.id === id);
      if (!existing) return;
      await cancelGoalReminder(existing.notificationId);
      await persistGoals(goals.filter((g) => g.id !== id));
    },
    [goals, persistGoals]
  );

  const completeGoal = useCallback(
    async (id: string) => {
      const existing = goals.find((g) => g.id === id);
      if (!existing || existing.status === 'completed') return;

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
      await persistStreak({ ...streakStore, [dateKey]: (streakStore[dateKey] ?? 0) + 1 });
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
    [goals, streakStore, persistGoals, persistStreak]
  );

  const requestNotificationPermission = useCallback(async () => {
    const status = await requestPermission();
    setPermissionState(status);
    return status;
  }, []);

  const refreshPermissionState = useCallback(async () => {
    setPermissionState(await getPermissionState());
  }, []);

  const streak = useMemo(() => computeStreak(streakStore), [streakStore]);

  const value: GoalsContextValue = {
    goals,
    isLoading,
    streak,
    permissionState,
    addGoal,
    updateGoal,
    deleteGoal,
    completeGoal,
    undoComplete,
    requestNotificationPermission,
    refreshPermissionState,
    isReminderInPast,
  };

  return <GoalsContext.Provider value={value}>{children}</GoalsContext.Provider>;
}

export function useGoals() {
  const ctx = useContext(GoalsContext);
  if (!ctx) throw new Error('useGoals must be used within a GoalsProvider');
  return ctx;
}

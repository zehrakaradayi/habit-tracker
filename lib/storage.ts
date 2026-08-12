import AsyncStorage from '@react-native-async-storage/async-storage';

import { Goal, StreakStore } from './types';

const GOALS_KEY = '@habit-tracker/goals';
const STREAK_KEY = '@habit-tracker/streak';

export async function loadGoals(): Promise<Goal[]> {
  const raw = await AsyncStorage.getItem(GOALS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Goal[];
  } catch {
    return [];
  }
}

export async function saveGoals(goals: Goal[]): Promise<void> {
  await AsyncStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

export async function loadStreakStore(): Promise<StreakStore> {
  const raw = await AsyncStorage.getItem(STREAK_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as StreakStore;
  } catch {
    return {};
  }
}

export async function saveStreakStore(store: StreakStore): Promise<void> {
  await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(store));
}

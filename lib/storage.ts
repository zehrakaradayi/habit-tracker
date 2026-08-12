import AsyncStorage from '@react-native-async-storage/async-storage';

import { EveningReminderSettings, Goal, QuietHoursSettings, StreakStore } from './types';

const GOALS_KEY = '@habit-tracker/goals';
const STREAK_KEY = '@habit-tracker/streak';
const EVENING_REMINDER_SETTINGS_KEY = '@habit-tracker/evening-reminder-settings';
const EVENING_REMINDER_STATE_KEY = '@habit-tracker/evening-reminder-state';
const QUIET_HOURS_KEY = '@habit-tracker/quiet-hours';
const THEME_PREFERENCE_KEY = '@habit-tracker/theme-preference';
const ONBOARDING_SEEN_KEY = '@habit-tracker/onboarding-seen';
const SWIPE_HINT_SEEN_KEY = '@habit-tracker/swipe-hint-seen';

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

export const DEFAULT_EVENING_REMINDER: EveningReminderSettings = {
  enabled: false,
  hour: 20,
  minute: 0,
};

export async function loadEveningReminderSettings(): Promise<EveningReminderSettings> {
  const raw = await AsyncStorage.getItem(EVENING_REMINDER_SETTINGS_KEY);
  if (!raw) return DEFAULT_EVENING_REMINDER;
  try {
    return { ...DEFAULT_EVENING_REMINDER, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_EVENING_REMINDER;
  }
}

export async function saveEveningReminderSettings(settings: EveningReminderSettings): Promise<void> {
  await AsyncStorage.setItem(EVENING_REMINDER_SETTINGS_KEY, JSON.stringify(settings));
}

export interface EveningReminderState {
  dateKey: string;
  notificationId: string | null;
}

export async function loadEveningReminderState(): Promise<EveningReminderState | null> {
  const raw = await AsyncStorage.getItem(EVENING_REMINDER_STATE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as EveningReminderState;
  } catch {
    return null;
  }
}

export async function saveEveningReminderState(state: EveningReminderState): Promise<void> {
  await AsyncStorage.setItem(EVENING_REMINDER_STATE_KEY, JSON.stringify(state));
}

export type ThemePreference = 'system' | 'light' | 'dark';

export async function loadThemePreference(): Promise<ThemePreference> {
  const raw = await AsyncStorage.getItem(THEME_PREFERENCE_KEY);
  return raw === 'light' || raw === 'dark' ? raw : 'system';
}

export async function saveThemePreference(preference: ThemePreference): Promise<void> {
  await AsyncStorage.setItem(THEME_PREFERENCE_KEY, preference);
}

export const DEFAULT_QUIET_HOURS: QuietHoursSettings = {
  enabled: false,
  startHour: 22,
  startMinute: 0,
  endHour: 8,
  endMinute: 0,
};

export async function loadQuietHours(): Promise<QuietHoursSettings> {
  const raw = await AsyncStorage.getItem(QUIET_HOURS_KEY);
  if (!raw) return DEFAULT_QUIET_HOURS;
  try {
    return { ...DEFAULT_QUIET_HOURS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_QUIET_HOURS;
  }
}

export async function saveQuietHours(settings: QuietHoursSettings): Promise<void> {
  await AsyncStorage.setItem(QUIET_HOURS_KEY, JSON.stringify(settings));
}

export async function loadHasSeenOnboarding(): Promise<boolean> {
  return (await AsyncStorage.getItem(ONBOARDING_SEEN_KEY)) === 'true';
}

export async function saveHasSeenOnboarding(): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_SEEN_KEY, 'true');
}

export async function loadHasSeenSwipeHint(): Promise<boolean> {
  return (await AsyncStorage.getItem(SWIPE_HINT_SEEN_KEY)) === 'true';
}

export async function saveHasSeenSwipeHint(): Promise<void> {
  await AsyncStorage.setItem(SWIPE_HINT_SEEN_KEY, 'true');
}

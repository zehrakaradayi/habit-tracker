import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { QuietHoursSettings } from './types';

export type PermissionState = 'granted' | 'denied' | 'undetermined';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('default', {
    name: 'default',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function getPermissionState(): Promise<PermissionState> {
  const { status } = await Notifications.getPermissionsAsync();
  return status as PermissionState;
}

export async function requestPermission(): Promise<PermissionState> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status as PermissionState;
}

export function computeReminderDate(deadlineIso: string, daysBefore: number): Date {
  const date = new Date(deadlineIso);
  date.setDate(date.getDate() - daysBefore);
  return date;
}

/**
 * If `date` falls inside the quiet-hours window, pushes it forward to the
 * window's end time (same day, or next day for an overnight window like
 * 22:00–08:00) instead of skipping the notification.
 */
export function applyQuietHours(date: Date, quietHours: QuietHoursSettings): Date {
  if (!quietHours.enabled) return date;

  const minutesOfDay = date.getHours() * 60 + date.getMinutes();
  const start = quietHours.startHour * 60 + quietHours.startMinute;
  const end = quietHours.endHour * 60 + quietHours.endMinute;
  const overnight = start > end;

  const isWithin = overnight ? minutesOfDay >= start || minutesOfDay < end : minutesOfDay >= start && minutesOfDay < end;
  if (!isWithin) return date;

  const shifted = new Date(date);
  shifted.setHours(quietHours.endHour, quietHours.endMinute, 0, 0);
  if (overnight && minutesOfDay >= start) {
    shifted.setDate(shifted.getDate() + 1);
  }
  return shifted;
}

interface ScheduleInput {
  id: string;
  title: string;
  deadline: string;
  reminderDaysBefore: number | null;
  quietHours?: QuietHoursSettings;
}

/**
 * Returns the scheduled notification id, or null if no reminder was requested
 * or the computed reminder time has already passed (caller decides how to
 * surface that as a validation error).
 */
export async function scheduleGoalReminder(goal: ScheduleInput): Promise<string | null> {
  if (goal.reminderDaysBefore == null) return null;

  let reminderDate = computeReminderDate(goal.deadline, goal.reminderDaysBefore);
  if (reminderDate.getTime() <= Date.now()) return null;
  if (goal.quietHours) reminderDate = applyQuietHours(reminderDate, goal.quietHours);

  return Notifications.scheduleNotificationAsync({
    content: {
      title: `Hedef hatırlatma: ${goal.title}`,
      body:
        goal.reminderDaysBefore === 0
          ? 'Bugün son gün!'
          : `Son tarihe ${goal.reminderDaysBefore} gün kaldı.`,
      data: { goalId: goal.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
    },
  });
}

export async function scheduleOneOffNotification(date: Date, title: string, body: string): Promise<string> {
  return Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
    },
  });
}

export async function cancelGoalReminder(notificationId: string | null | undefined): Promise<void> {
  if (!notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Already fired or cancelled — nothing to do.
  }
}

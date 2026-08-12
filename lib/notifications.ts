import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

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

interface ScheduleInput {
  id: string;
  title: string;
  deadline: string;
  reminderDaysBefore: number | null;
}

/**
 * Returns the scheduled notification id, or null if no reminder was requested
 * or the computed reminder time has already passed (caller decides how to
 * surface that as a validation error).
 */
export async function scheduleGoalReminder(goal: ScheduleInput): Promise<string | null> {
  if (goal.reminderDaysBefore == null) return null;

  const reminderDate = computeReminderDate(goal.deadline, goal.reminderDaysBefore);
  if (reminderDate.getTime() <= Date.now()) return null;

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

export async function cancelGoalReminder(notificationId: string | null | undefined): Promise<void> {
  if (!notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Already fired or cancelled — nothing to do.
  }
}

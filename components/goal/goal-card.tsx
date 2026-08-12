import { Pressable, StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatDateTime, isOverdue } from '@/lib/date';
import { Goal } from '@/lib/types';

interface GoalCardProps {
  goal: Goal;
  onPress: () => void;
  onComplete: () => void;
  onUndo: () => void;
  onDelete: () => void;
}

export function GoalCard({ goal, onPress, onComplete, onUndo, onDelete }: GoalCardProps) {
  const theme = Colors[useColorScheme() ?? 'light'];
  const overdue = goal.status === 'active' && isOverdue(goal.deadline);

  const badge = goal.status === 'completed'
    ? { label: 'Tamamlandı', color: theme.success }
    : overdue
      ? { label: 'Süresi Geçti', color: theme.danger }
      : { label: 'Aktif', color: theme.tint };

  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.header}>
        <ThemedText
          type="defaultSemiBold"
          style={goal.status === 'completed' ? styles.strikethrough : undefined}
          numberOfLines={2}>
          {goal.title}
        </ThemedText>
        <View style={[styles.badge, { backgroundColor: badge.color }]}>
          <ThemedText style={styles.badgeText}>{badge.label}</ThemedText>
        </View>
      </View>

      {!!goal.description && (
        <ThemedText style={[styles.description, { color: theme.mutedText }]} numberOfLines={2}>
          {goal.description}
        </ThemedText>
      )}

      <View style={styles.metaRow}>
        <IconSymbol name="calendar" size={14} color={theme.mutedText} />
        <ThemedText style={[styles.metaText, { color: theme.mutedText }]}>
          {formatDateTime(goal.deadline)}
        </ThemedText>
        {goal.reminderDaysBefore != null && (
          <>
            <IconSymbol name="bell.fill" size={14} color={theme.mutedText} style={styles.metaIconSpacing} />
            <ThemedText style={[styles.metaText, { color: theme.mutedText }]}>
              {goal.reminderDaysBefore === 0 ? 'Aynı gün' : `${goal.reminderDaysBefore} gün önce`}
            </ThemedText>
          </>
        )}
      </View>

      <View style={styles.actions}>
        {goal.status === 'active' ? (
          <Pressable
            onPress={onComplete}
            hitSlop={8}
            style={[styles.actionButton, { borderColor: theme.border }]}>
            <IconSymbol name="checkmark.circle.fill" size={16} color={theme.success} />
            <ThemedText style={[styles.actionText, { color: theme.success }]}>Tamamla</ThemedText>
          </Pressable>
        ) : (
          <Pressable
            onPress={onUndo}
            hitSlop={8}
            style={[styles.actionButton, { borderColor: theme.border }]}>
            <IconSymbol name="arrow.uturn.backward" size={16} color={theme.tint} />
            <ThemedText style={[styles.actionText, { color: theme.tint }]}>Geri Al</ThemedText>
          </Pressable>
        )}
        <Pressable
          onPress={onDelete}
          hitSlop={8}
          style={[styles.actionButton, { borderColor: theme.border }]}>
          <IconSymbol name="trash.fill" size={16} color={theme.danger} />
          <ThemedText style={[styles.actionText, { color: theme.danger }]}>Sil</ThemedText>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  description: {
    fontSize: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  metaIconSpacing: {
    marginLeft: 10,
  },
  metaText: {
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

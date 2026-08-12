import { Pressable, StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getCategory } from '@/lib/categories';
import { formatDateTime, isOverdue } from '@/lib/date';
import { Priority, priorityLabel } from '@/lib/priority';
import { Goal } from '@/lib/types';

interface GoalCardProps {
  goal: Goal;
  onPress: () => void;
  onComplete: () => void;
  onUndo: () => void;
  onDelete: () => void;
  onLongPress?: () => void;
  selectionMode?: boolean;
  selected?: boolean;
}

export function GoalCard({
  goal,
  onPress,
  onComplete,
  onUndo,
  onDelete,
  onLongPress,
  selectionMode,
  selected,
}: GoalCardProps) {
  const theme = Colors[useColorScheme() ?? 'light'];
  const isCompleted = goal.status === 'completed';
  const overdue = goal.status === 'active' && isOverdue(goal.deadline);
  const priority: Priority = goal.priority ?? 'medium';
  const category = getCategory(goal.category);

  const badge = isCompleted
    ? { label: 'Tamamlandı', color: theme.success, textColor: theme.strongForeground }
    : overdue
      ? { label: 'Süresi Geçti', color: theme.danger, textColor: theme.strongForeground }
      : { label: 'Aktif', color: theme.tint, textColor: '#FFFFFF' };

  const priorityAccent: Record<Priority, string> = {
    high: theme.danger,
    medium: theme.warning,
    low: theme.border,
  };

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${goal.title}, ${badge.label}`}
      accessibilityHint={selectionMode ? 'Seçmek için dokun' : 'Düzenlemek için dokun'}
      accessibilityActions={
        selectionMode
          ? undefined
          : [
              isCompleted ? { name: 'undo', label: 'Geri al' } : { name: 'complete', label: 'Tamamla' },
              { name: 'delete', label: 'Sil' },
            ]
      }
      onAccessibilityAction={(event) => {
        switch (event.nativeEvent.actionName) {
          case 'complete':
            onComplete();
            break;
          case 'undo':
            onUndo();
            break;
          case 'delete':
            onDelete();
            break;
        }
      }}
      style={[
        styles.card,
        { backgroundColor: theme.card, borderColor: theme.border, borderLeftColor: priorityAccent[priority] },
        isCompleted && { backgroundColor: theme.successMuted, borderColor: theme.success },
        selected && { borderColor: theme.tint, borderWidth: 2 },
      ]}>
      <View style={styles.header}>
        {selectionMode && (
          <View
            style={[
              styles.checkbox,
              { borderColor: selected ? theme.tint : theme.border },
              selected && { backgroundColor: theme.tint },
            ]}>
            {selected && <IconSymbol name="checkmark.circle.fill" size={14} color="#FFFFFF" />}
          </View>
        )}
        <ThemedText
          type="defaultSemiBold"
          style={[styles.headerTitle, isCompleted ? styles.strikethrough : undefined]}
          numberOfLines={2}>
          {goal.title}
        </ThemedText>
        <View style={[styles.badge, { backgroundColor: badge.color }]}>
          <ThemedText style={[styles.badgeText, { color: badge.textColor }]}>{badge.label}</ThemedText>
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
        {priority !== 'low' && (
          <>
            <IconSymbol name="flag.fill" size={13} color={priorityAccent[priority]} style={styles.metaIconSpacing} />
            <ThemedText style={[styles.metaText, { color: priorityAccent[priority] }]}>
              {priorityLabel(priority)}
            </ThemedText>
          </>
        )}
      </View>

      {!!category && (
        <View style={styles.categoryRow}>
          <View style={[styles.categoryPill, { backgroundColor: category.color + '22' }]}>
            <View style={[styles.categoryDot, { backgroundColor: category.color }]} />
            <ThemedText style={[styles.categoryText, { color: category.color }]}>{category.label}</ThemedText>
          </View>
        </View>
      )}

      {!selectionMode && (
        <View style={styles.actions}>
          {!isCompleted ? (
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
              <IconSymbol name="arrow.uturn.backward" size={16} color={theme.text} />
              <ThemedText style={[styles.actionText, { color: theme.text }]}>Geri Al</ThemedText>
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
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderLeftWidth: 4,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  headerTitle: {
    flex: 1,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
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
  categoryRow: {
    flexDirection: 'row',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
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

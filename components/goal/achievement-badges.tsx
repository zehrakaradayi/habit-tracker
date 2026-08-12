import { ScrollView, StyleSheet, View } from 'react-native';

import { IconSymbol, IconSymbolName } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ACHIEVEMENTS, AchievementDef, isAchievementUnlocked } from '@/lib/achievements';

interface AchievementBadgesProps {
  bestStreak: number;
  completedCount: number;
}

export function AchievementBadges({ bestStreak, completedCount }: AchievementBadgesProps) {
  const theme = Colors[useColorScheme() ?? 'light'];
  const streakDefs = ACHIEVEMENTS.filter((a) => a.kind === 'streak');
  const completedDefs = ACHIEVEMENTS.filter((a) => a.kind === 'completed');

  const renderRow = (defs: AchievementDef[], color: string, icon: IconSymbolName) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {defs.map((def) => {
        const unlocked = isAchievementUnlocked(def, bestStreak, completedCount);
        return (
          <View key={def.id} style={styles.item}>
            <View
              style={[
                styles.circle,
                {
                  borderColor: unlocked ? color : theme.border,
                  backgroundColor: unlocked ? color + '22' : theme.background,
                },
              ]}>
              <IconSymbol name={icon} size={20} color={unlocked ? color : theme.mutedText} />
            </View>
            <ThemedText
              style={[styles.itemLabel, { color: unlocked ? theme.text : theme.mutedText }]}>
              {def.threshold}
            </ThemedText>
          </View>
        );
      })}
    </ScrollView>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <ThemedText type="defaultSemiBold" style={styles.title}>
        Rozetler
      </ThemedText>

      <ThemedText style={[styles.groupLabel, { color: theme.mutedText }]}>Streak (en iyi)</ThemedText>
      {renderRow(streakDefs, theme.warning, 'flame.fill')}

      <ThemedText style={[styles.groupLabel, { color: theme.mutedText }]}>Tamamlanan hedef</ThemedText>
      {renderRow(completedDefs, theme.success, 'checkmark.circle.fill')}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    gap: 8,
  },
  title: {
    fontSize: 14,
  },
  groupLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  row: {
    gap: 14,
    paddingVertical: 4,
  },
  item: {
    alignItems: 'center',
    gap: 4,
  },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
});

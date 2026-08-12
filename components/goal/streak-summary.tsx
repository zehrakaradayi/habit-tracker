import { StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { StreakSummary as StreakSummaryData } from '@/lib/types';

export function StreakSummary({ streak }: { streak: StreakSummaryData }) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={[styles.container, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.item}>
        <IconSymbol name="flame.fill" size={16} color={theme.warning} />
        <ThemedText type="defaultSemiBold">{streak.currentStreak} günlük streak</ThemedText>
      </View>
      <View style={[styles.divider, { backgroundColor: theme.border }]} />
      <View style={styles.item}>
        <IconSymbol name="trophy.fill" size={16} color={theme.tint} />
        <ThemedText style={{ color: theme.mutedText }}>En iyi {streak.bestStreak}</ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    gap: 12,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 18,
  },
});

import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useGoals } from '@/context/goals-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function StreakScreen() {
  const theme = Colors[useColorScheme() ?? 'light'];
  const { streak, goals } = useGoals();

  const completedCount = goals.filter((g) => g.status === 'completed').length;

  const message =
    streak.currentStreak === 0
      ? 'Bugün bir hedefi tamamlayarak yeni bir streak başlat.'
      : streak.currentStreak === streak.bestStreak
        ? 'Rekorunu zorluyorsun, devam et!'
        : 'Güzel gidiyor, seriyi bozma.';

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.header}>
        <ThemedText type="title">Streak</ThemedText>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <IconSymbol name="flame.fill" size={28} color={theme.warning} />
          <ThemedText type="title" style={styles.statValue}>
            {streak.currentStreak}
          </ThemedText>
          <ThemedText style={[styles.statLabel, { color: theme.mutedText }]}>Güncel Streak</ThemedText>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <IconSymbol name="trophy.fill" size={28} color={theme.tint} />
          <ThemedText type="title" style={styles.statValue}>
            {streak.bestStreak}
          </ThemedText>
          <ThemedText style={[styles.statLabel, { color: theme.mutedText }]}>En İyi Streak</ThemedText>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <ThemedText style={styles.message}>{message}</ThemedText>
      </View>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.totalRow}>
          <IconSymbol name="checkmark.circle.fill" size={20} color={theme.success} />
          <ThemedText type="defaultSemiBold">Toplam tamamlanan hedef</ThemedText>
        </View>
        <ThemedText type="title" style={styles.totalValue}>
          {completedCount}
        </ThemedText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
  },
  statCard: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 36,
  },
  statLabel: {
    fontSize: 12,
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
  },
  message: {
    fontSize: 14,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  totalValue: {
    fontSize: 28,
    marginTop: 6,
  },
});

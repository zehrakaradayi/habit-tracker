import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useGoals } from '@/context/goals-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { CATEGORIES } from '@/lib/categories';
import { addDaysToKey, shortWeekdayLabel, todayKey } from '@/lib/date';

export default function StatsScreen() {
  const theme = Colors[useColorScheme() ?? 'light'];
  const { goals, completionsByDate } = useGoals();

  const total = goals.length;
  const completedCount = goals.filter((g) => g.status === 'completed').length;
  const completionRate = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  const today = todayKey();
  const last7 = Array.from({ length: 7 }, (_, i) => addDaysToKey(today, -(6 - i)));
  const weekCounts = last7.map((key) => completionsByDate[key] ?? 0);
  const maxWeekCount = Math.max(1, ...weekCounts);

  const categoryCounts = CATEGORIES.map((c) => ({
    ...c,
    count: goals.filter((g) => g.category === c.id).length,
  })).filter((c) => c.count > 0);
  const maxCategoryCount = Math.max(1, ...categoryCounts.map((c) => c.count));

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.header}>
        <ThemedText type="title">İstatistik</ThemedText>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.rateHeader}>
            <ThemedText type="defaultSemiBold">Tamamlama Oranı</ThemedText>
            <ThemedText type="defaultSemiBold" style={{ color: theme.tint }}>
              %{completionRate}
            </ThemedText>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
            <View style={[styles.progressFill, { backgroundColor: theme.tint, width: `${completionRate}%` }]} />
          </View>
          <ThemedText style={[styles.rateHint, { color: theme.mutedText }]}>
            {completedCount} / {total} hedef tamamlandı
          </ThemedText>
        </View>

        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
            Son 7 Gün
          </ThemedText>
          <View style={styles.barChart}>
            {last7.map((key, i) => {
              const count = weekCounts[i];
              const heightPct = count === 0 ? 4 : (count / maxWeekCount) * 100;
              return (
                <View key={key} style={styles.barColumn}>
                  <ThemedText style={styles.barCount}>{count}</ThemedText>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.bar,
                        { height: `${heightPct}%`, backgroundColor: count > 0 ? theme.tint : theme.border },
                      ]}
                    />
                  </View>
                  <ThemedText style={[styles.barLabel, { color: theme.mutedText }]}>
                    {shortWeekdayLabel(key)}
                  </ThemedText>
                </View>
              );
            })}
          </View>
        </View>

        {categoryCounts.length > 0 && (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <ThemedText type="defaultSemiBold" style={styles.cardTitle}>
              Kategori Dağılımı
            </ThemedText>
            {categoryCounts.map((c) => (
              <View key={c.id} style={styles.categoryRow}>
                <View style={styles.categoryLabelRow}>
                  <View style={[styles.dot, { backgroundColor: c.color }]} />
                  <ThemedText style={styles.categoryLabel}>{c.label}</ThemedText>
                  <ThemedText style={{ color: theme.mutedText }}>{c.count}</ThemedText>
                </View>
                <View style={[styles.categoryTrack, { backgroundColor: theme.border }]}>
                  <View
                    style={[
                      styles.categoryFill,
                      { backgroundColor: c.color, width: `${(c.count / maxCategoryCount) * 100}%` },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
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
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  cardTitle: {
    fontSize: 14,
  },
  rateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    borderRadius: 4,
  },
  rateHint: {
    fontSize: 12,
  },
  barChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  barColumn: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  barCount: {
    fontSize: 11,
    fontWeight: '700',
  },
  barTrack: {
    height: 70,
    width: 14,
    justifyContent: 'flex-end',
  },
  bar: {
    width: 14,
    borderRadius: 5,
    minHeight: 3,
  },
  barLabel: {
    fontSize: 11,
  },
  categoryRow: {
    gap: 6,
  },
  categoryLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryLabel: {
    flex: 1,
    fontSize: 13,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  categoryFill: {
    height: 6,
    borderRadius: 3,
  },
});

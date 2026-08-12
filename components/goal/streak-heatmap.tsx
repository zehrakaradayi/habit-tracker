import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { addDaysToKey, todayKey } from '@/lib/date';

const WEEKS = 12;
const CELL_SIZE = 13;
const CELL_GAP = 4;

interface DayCell {
  key: string;
  count: number;
}

function buildColumns(completions: Record<string, number>): DayCell[][] {
  const today = todayKey();
  const totalDays = WEEKS * 7;
  const days: DayCell[] = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const key = addDaysToKey(today, -i);
    days.push({ key, count: completions[key] ?? 0 });
  }
  const columns: DayCell[][] = [];
  for (let c = 0; c < WEEKS; c++) {
    columns.push(days.slice(c * 7, c * 7 + 7));
  }
  return columns;
}

export function StreakHeatmap({ completionsByDate }: { completionsByDate: Record<string, number> }) {
  const theme = Colors[useColorScheme() ?? 'light'];
  const columns = buildColumns(completionsByDate);

  const cellColor = (count: number) => {
    if (count === 0) return theme.card;
    if (count === 1) return theme.success + '80';
    return theme.success;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <ThemedText type="defaultSemiBold" style={styles.title}>
        Son {WEEKS} hafta
      </ThemedText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.grid}>
          {columns.map((column, columnIndex) => (
            <View key={columnIndex} style={styles.column}>
              {column.map((day) => (
                <View
                  key={day.key}
                  style={[
                    styles.cell,
                    { backgroundColor: cellColor(day.count), borderColor: theme.border },
                  ]}
                />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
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
    gap: 10,
  },
  title: {
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    gap: CELL_GAP,
  },
  column: {
    gap: CELL_GAP,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 3,
    borderWidth: StyleSheet.hairlineWidth,
  },
});

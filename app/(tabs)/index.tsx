import { useCallback, useMemo } from 'react';
import { router } from 'expo-router';
import { Alert, Pressable, SectionList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/goal/empty-state';
import { GoalCard } from '@/components/goal/goal-card';
import { PermissionBanner } from '@/components/goal/permission-banner';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useGoals } from '@/context/goals-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { isOverdue } from '@/lib/date';
import { Goal } from '@/lib/types';

export default function GoalsScreen() {
  const theme = Colors[useColorScheme() ?? 'light'];
  const { goals, isLoading, permissionState, completeGoal, undoComplete, deleteGoal } = useGoals();

  const sections = useMemo(() => {
    const overdue = goals.filter((g) => g.status === 'active' && isOverdue(g.deadline));
    const active = goals.filter((g) => g.status === 'active' && !isOverdue(g.deadline));
    const completed = goals
      .filter((g) => g.status === 'completed')
      .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));

    return [
      { title: `Süresi Geçti (${overdue.length})`, data: overdue },
      { title: `Aktif (${active.length})`, data: active },
      { title: `Tamamlandı (${completed.length})`, data: completed },
    ].filter((section) => section.data.length > 0);
  }, [goals]);

  const handleDelete = useCallback(
    (goal: Goal) => {
      Alert.alert('Hedefi sil', `"${goal.title}" silinsin mi? Bu işlem geri alınamaz.`, [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Sil', style: 'destructive', onPress: () => deleteGoal(goal.id) },
      ]);
    },
    [deleteGoal]
  );

  if (isLoading) {
    return <ThemedView style={styles.flex} />;
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.header}>
        <ThemedText type="title">Hedeflerim</ThemedText>
        <Pressable
          onPress={() => router.push('/goal/new')}
          style={[styles.addButton, { backgroundColor: theme.tint }]}
          hitSlop={8}>
          <IconSymbol name="plus" size={22} color="#fff" />
        </Pressable>
      </View>

      {permissionState === 'denied' && <PermissionBanner />}

      {goals.length === 0 ? (
        <EmptyState
          title="Henüz hedef yok"
          subtitle="Sağ üstteki + butonuyla ilk hedefini oluştur."
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => (
            <ThemedText type="defaultSemiBold" style={styles.sectionHeader}>
              {section.title}
            </ThemedText>
          )}
          renderItem={({ item }) => (
            <GoalCard
              goal={item}
              onPress={() => router.push(`/goal/${item.id}`)}
              onComplete={() => completeGoal(item.id)}
              onUndo={() => undoComplete(item.id)}
              onDelete={() => handleDelete(item)}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  sectionHeader: {
    marginTop: 12,
    marginBottom: 8,
  },
  separator: {
    height: 10,
  },
});

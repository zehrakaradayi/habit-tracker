import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BulkActionBar } from '@/components/goal/bulk-action-bar';
import { CategoryFilterBar } from '@/components/goal/category-filter-bar';
import { CelebrationOverlay } from '@/components/goal/celebration-overlay';
import { EmptyState } from '@/components/goal/empty-state';
import { OverdueBanner } from '@/components/goal/overdue-banner';
import { PermissionBanner } from '@/components/goal/permission-banner';
import { QuoteCard } from '@/components/goal/quote-card';
import { Snackbar } from '@/components/goal/snackbar';
import { StreakSummary } from '@/components/goal/streak-summary';
import { SwipeableGoalCard } from '@/components/goal/swipeable-goal-card';
import { SwipeHint } from '@/components/goal/swipe-hint';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useGoals } from '@/context/goals-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { findNewlyUnlocked } from '@/lib/achievements';
import { isOverdue, timeOfDayGreeting } from '@/lib/date';
import { GOAL_TEMPLATES } from '@/lib/goal-templates';
import { SortMode, sortGoals } from '@/lib/sort';
import { loadHasSeenOnboarding, loadHasSeenSwipeHint, saveHasSeenSwipeHint } from '@/lib/storage';
import { Goal } from '@/lib/types';

const SNACKBAR_DURATION_MS = 4000;
const CELEBRATION_DURATION_MS = 1800;

interface SnackbarState {
  key: number;
  message: string;
  onUndo: () => void;
}

export default function GoalsScreen() {
  const theme = Colors[useColorScheme() ?? 'light'];
  const {
    goals,
    isLoading,
    streak,
    permissionState,
    completeGoal,
    completeGoals,
    undoComplete,
    undoCompletes,
    deleteGoal,
    deleteGoals,
    restoreGoal,
    restoreGoals,
  } = useGoals();
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | 'all'>('all');
  const [sortMode, setSortMode] = useState<SortMode>('deadline');
  const [searchQuery, setSearchQuery] = useState('');
  const [onboardingReady, setOnboardingReady] = useState(false);
  const [showSwipeHint, setShowSwipeHint] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const snackbarTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const celebrationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadHasSeenOnboarding().then((seen) => {
      if (seen) {
        setOnboardingReady(true);
      } else {
        router.replace('/onboarding');
      }
    });
  }, []);

  useEffect(() => {
    if (goals.length === 0) return;
    loadHasSeenSwipeHint().then((seen) => setShowSwipeHint(!seen));
  }, [goals.length]);

  const dismissSwipeHint = useCallback(() => {
    setShowSwipeHint(false);
    saveHasSeenSwipeHint();
  }, []);

  const showSnackbar = useCallback((message: string, onUndo: () => void) => {
    if (snackbarTimer.current) clearTimeout(snackbarTimer.current);
    setSnackbar({ key: Date.now(), message, onUndo });
    snackbarTimer.current = setTimeout(() => setSnackbar(null), SNACKBAR_DURATION_MS);
  }, []);

  const overdueCount = useMemo(
    () => goals.filter((g) => g.status === 'active' && isOverdue(g.deadline)).length,
    [goals]
  );

  const visibleGoals = useMemo(() => {
    let list = selectedCategory === 'all' ? goals : goals.filter((g) => g.category === selectedCategory);
    const query = searchQuery.trim().toLowerCase();
    if (query) {
      list = list.filter(
        (g) => g.title.toLowerCase().includes(query) || (g.description ?? '').toLowerCase().includes(query)
      );
    }
    return list;
  }, [goals, selectedCategory, searchQuery]);

  const sections = useMemo(() => {
    const overdue = sortGoals(
      visibleGoals.filter((g) => g.status === 'active' && isOverdue(g.deadline)),
      sortMode
    );
    const active = sortGoals(
      visibleGoals.filter((g) => g.status === 'active' && !isOverdue(g.deadline)),
      sortMode
    );
    const completed = visibleGoals
      .filter((g) => g.status === 'completed')
      .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));

    return [
      { key: 'overdue', title: 'Süresi Geçti', data: overdue, emptyText: 'Süresi geçmiş hedef yok.' },
      { key: 'active', title: 'Aktif', data: active, emptyText: 'Aktif hedef yok.' },
      { key: 'completed', title: 'Tamamlandı', data: completed, emptyText: 'Henüz tamamlanan hedef yok.' },
    ];
  }, [visibleGoals, sortMode]);

  const handleComplete = useCallback(
    async (goal: Goal) => {
      const beforeBestStreak = streak.bestStreak;
      const beforeCompletedCount = goals.filter((g) => g.status === 'completed').length;

      const result = await completeGoal(goal.id);

      const newlyUnlocked = findNewlyUnlocked(
        beforeBestStreak,
        beforeCompletedCount,
        result.bestStreak,
        beforeCompletedCount + 1
      );

      let message = `"${goal.title}" tamamlandı`;
      if (newlyUnlocked.length > 0) {
        message += ` · Yeni rozet: ${newlyUnlocked.map((b) => b.label).join(', ')} 🏅`;
      }
      showSnackbar(message, () => undoComplete(goal.id));

      if (result.isNewBest) {
        if (celebrationTimer.current) clearTimeout(celebrationTimer.current);
        setCelebrating(true);
        celebrationTimer.current = setTimeout(() => setCelebrating(false), CELEBRATION_DURATION_MS);
      }
    },
    [completeGoal, showSnackbar, undoComplete, streak.bestStreak, goals]
  );

  const handleDelete = useCallback(
    async (goal: Goal) => {
      const deleted = await deleteGoal(goal.id);
      if (!deleted) return;
      showSnackbar(`"${goal.title}" silindi`, () => restoreGoal(deleted));
    },
    [deleteGoal, restoreGoal, showSnackbar]
  );

  const enterSelectionMode = useCallback((id: string) => {
    setSelectionMode(true);
    setSelectedIds(new Set([id]));
  }, []);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const cancelSelection = useCallback(() => {
    setSelectionMode(false);
    setSelectedIds(new Set());
  }, []);

  const handleBulkComplete = useCallback(async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    await completeGoals(ids);
    showSnackbar(`${ids.length} hedef tamamlandı`, () => undoCompletes(ids));
    cancelSelection();
  }, [selectedIds, completeGoals, showSnackbar, undoCompletes, cancelSelection]);

  const handleBulkDelete = useCallback(async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    const deleted = await deleteGoals(ids);
    showSnackbar(`${deleted.length} hedef silindi`, () => restoreGoals(deleted));
    cancelSelection();
  }, [selectedIds, deleteGoals, restoreGoals, showSnackbar, cancelSelection]);

  const handleSnackbarAction = useCallback(() => {
    if (!snackbar) return;
    if (snackbarTimer.current) clearTimeout(snackbarTimer.current);
    snackbar.onUndo();
    setSnackbar(null);
  }, [snackbar]);

  if (isLoading || !onboardingReady) {
    return <ThemedView style={styles.flex} />;
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.header}>
        <View>
          <ThemedText style={[styles.greeting, { color: theme.mutedText }]}>{timeOfDayGreeting()} 👋</ThemedText>
          <ThemedText type="title">Hedeflerim</ThemedText>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => router.push('/settings')}
            style={[styles.iconButton, { borderColor: theme.border }]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Ayarlar">
            <IconSymbol name="gearshape.fill" size={20} color={theme.mutedText} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/goal/new')}
            style={[styles.addButton, { backgroundColor: theme.tint }]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Yeni hedef ekle">
            <IconSymbol name="plus" size={22} color="#fff" />
          </Pressable>
        </View>
      </View>

      {goals.length > 0 && <StreakSummary streak={streak} />}

      <QuoteCard />

      {permissionState === 'denied' && <PermissionBanner />}

      {overdueCount > 0 && (
        <OverdueBanner count={overdueCount} onPress={() => setSelectedCategory('all')} />
      )}

      {goals.length === 0 ? (
        <EmptyState
          title="Henüz hedef yok"
          subtitle="İlk hedefini oluşturarak başla."
          actionLabel="Hedef Oluştur"
          onAction={() => router.push('/goal/new')}
          templates={GOAL_TEMPLATES}
          onTemplatePress={(templateTitle) =>
            router.push({ pathname: '/goal/[id]', params: { id: 'new', title: templateTitle } })
          }
        />
      ) : (
        <>
          <View style={[styles.searchBar, { borderColor: theme.border, backgroundColor: theme.card }]}>
            <IconSymbol name="magnifyingglass" size={16} color={theme.mutedText} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Hedeflerde ara..."
              placeholderTextColor={theme.mutedText}
              style={[styles.searchInput, { color: theme.text }]}
            />
            {!!searchQuery && (
              <Pressable
                onPress={() => setSearchQuery('')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Aramayı temizle">
                <IconSymbol name="xmark" size={16} color={theme.mutedText} />
              </Pressable>
            )}
          </View>

          <CategoryFilterBar selected={selectedCategory} onSelect={setSelectedCategory} />

          <Pressable
            onPress={() => setSortMode((m) => (m === 'deadline' ? 'priority' : 'deadline'))}
            style={styles.sortToggle}
            hitSlop={8}>
            <IconSymbol name="arrow.up.arrow.down" size={13} color={theme.mutedText} />
            <ThemedText style={[styles.sortToggleText, { color: theme.mutedText }]}>
              {sortMode === 'deadline' ? 'Tarihe göre sıralı' : 'Önceliğe göre sıralı'}
            </ThemedText>
          </Pressable>

          {showSwipeHint && <SwipeHint onDismiss={dismissSwipeHint} />}

          <ScrollView contentContainerStyle={styles.listContent}>
            {sections.map((section) => (
              <View key={section.key}>
                <ThemedText type="defaultSemiBold" style={styles.sectionHeader}>
                  {section.title} ({section.data.length})
                </ThemedText>
                {section.data.length === 0 ? (
                  <ThemedText style={[styles.sectionEmpty, { color: theme.mutedText }]}>
                    {section.emptyText}
                  </ThemedText>
                ) : (
                  section.data.map((goal) => (
                    <View key={goal.id} style={styles.cardWrapper}>
                      <SwipeableGoalCard
                        goal={goal}
                        onPress={
                          selectionMode ? () => toggleSelect(goal.id) : () => router.push(`/goal/${goal.id}`)
                        }
                        onComplete={() => handleComplete(goal)}
                        onUndo={() => undoComplete(goal.id)}
                        onDelete={() => handleDelete(goal)}
                        onLongPress={() => enterSelectionMode(goal.id)}
                        selectionMode={selectionMode}
                        selected={selectedIds.has(goal.id)}
                      />
                    </View>
                  ))
                )}
              </View>
            ))}
          </ScrollView>
        </>
      )}

      {selectionMode ? (
        <BulkActionBar
          count={selectedIds.size}
          onComplete={handleBulkComplete}
          onDelete={handleBulkDelete}
          onCancel={cancelSelection}
        />
      ) : (
        snackbar && (
          <Snackbar
            key={snackbar.key}
            message={snackbar.message}
            actionLabel="Geri Al"
            onAction={handleSnackbarAction}
          />
        )
      )}

      {celebrating && <CelebrationOverlay />}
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
  greeting: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 2,
  },
  sortToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: 5,
    paddingHorizontal: 16,
    marginTop: 10,
  },
  sortToggleText: {
    fontSize: 12,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  sectionHeader: {
    marginTop: 12,
    marginBottom: 8,
  },
  sectionEmpty: {
    fontSize: 13,
    marginBottom: 8,
  },
  cardWrapper: {
    marginBottom: 10,
  },
});

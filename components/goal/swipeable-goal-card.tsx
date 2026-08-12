import * as Haptics from 'expo-haptics';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';

import { GoalCard } from '@/components/goal/goal-card';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Goal } from '@/lib/types';

interface SwipeableGoalCardProps {
  goal: Goal;
  onPress: () => void;
  onComplete: () => void;
  onUndo: () => void;
  onDelete: () => void;
  onLongPress?: () => void;
  selectionMode?: boolean;
  selected?: boolean;
}

export function SwipeableGoalCard({
  goal,
  onPress,
  onComplete,
  onUndo,
  onDelete,
  onLongPress,
  selectionMode,
  selected,
}: SwipeableGoalCardProps) {
  const theme = Colors[useColorScheme() ?? 'light'];
  const ref = useRef<Swipeable>(null);
  const isCompleted = goal.status === 'completed';

  if (selectionMode) {
    return (
      <GoalCard
        goal={goal}
        onPress={onPress}
        onComplete={onComplete}
        onUndo={onUndo}
        onDelete={onDelete}
        onLongPress={onLongPress}
        selectionMode
        selected={selected}
      />
    );
  }

  const handleComplete = () => {
    ref.current?.close();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onComplete();
  };

  const handleUndo = () => {
    ref.current?.close();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onUndo();
  };

  const handleDelete = () => {
    ref.current?.close();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    onDelete();
  };

  const renderLeftActions = (_progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
    const scale = dragX.interpolate({ inputRange: [0, 80], outputRange: [0.6, 1], extrapolate: 'clamp' });
    return (
      <Pressable
        onPress={isCompleted ? handleUndo : handleComplete}
        style={[styles.action, { backgroundColor: theme.success }]}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <IconSymbol
            name={isCompleted ? 'arrow.uturn.backward' : 'checkmark.circle.fill'}
            size={24}
            color={theme.strongForeground}
          />
        </Animated.View>
      </Pressable>
    );
  };

  const renderRightActions = (_progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
    const scale = dragX.interpolate({ inputRange: [-80, 0], outputRange: [1, 0.6], extrapolate: 'clamp' });
    return (
      <Pressable onPress={handleDelete} style={[styles.action, { backgroundColor: theme.danger }]}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <IconSymbol name="trash.fill" size={24} color={theme.strongForeground} />
        </Animated.View>
      </Pressable>
    );
  };

  return (
    <Swipeable
      ref={ref}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      leftThreshold={60}
      rightThreshold={60}
      overshootLeft={false}
      overshootRight={false}>
      <GoalCard
        goal={goal}
        onPress={onPress}
        onComplete={handleComplete}
        onUndo={handleUndo}
        onDelete={handleDelete}
        onLongPress={onLongPress}
      />
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  action: {
    flex: 1,
    width: 76,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

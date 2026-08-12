import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { CATEGORIES } from '@/lib/categories';

interface CategoryFilterBarProps {
  selected: string | 'all';
  onSelect: (id: string | 'all') => void;
}

export function CategoryFilterBar({ selected, onSelect }: CategoryFilterBarProps) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}>
      <Pressable
        onPress={() => onSelect('all')}
        style={[
          styles.chip,
          { borderColor: theme.border },
          selected === 'all' && { backgroundColor: theme.tint, borderColor: theme.tint },
        ]}>
        <ThemedText style={selected === 'all' ? styles.chipTextSelected : undefined}>Tümü</ThemedText>
      </Pressable>
      {CATEGORIES.map((category) => {
        const isSelected = selected === category.id;
        return (
          <Pressable
            key={category.id}
            onPress={() => onSelect(category.id)}
            style={[
              styles.chip,
              { borderColor: isSelected ? category.color : theme.border },
              isSelected && { backgroundColor: category.color + '22' },
            ]}>
            <View style={[styles.dot, { backgroundColor: category.color }]} />
            <ThemedText style={isSelected ? { color: category.color, fontWeight: '700' } : undefined}>
              {category.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipTextSelected: {
    color: '#fff',
    fontWeight: '700',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
});

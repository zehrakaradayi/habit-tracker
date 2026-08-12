import { Pressable, StyleSheet } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function OverdueBanner({ count, onPress }: { count: number; onPress: () => void }) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <Pressable
      onPress={onPress}
      style={[styles.container, { backgroundColor: theme.card, borderColor: theme.danger }]}>
      <IconSymbol name="exclamationmark.triangle.fill" size={18} color={theme.danger} />
      <ThemedText style={[styles.text, { color: theme.danger }]}>
        {count === 1 ? '1 hedefin süresi geçti' : `${count} hedefin süresi geçti`}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  text: {
    fontSize: 13,
    fontWeight: '700',
  },
});

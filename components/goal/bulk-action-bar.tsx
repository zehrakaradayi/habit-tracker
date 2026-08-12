import { Pressable, StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface BulkActionBarProps {
  count: number;
  onComplete: () => void;
  onDelete: () => void;
  onCancel: () => void;
}

export function BulkActionBar({ count, onComplete, onDelete, onCancel }: BulkActionBarProps) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={[styles.container, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <Pressable
        onPress={onCancel}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Seçimi iptal et">
        <IconSymbol name="xmark" size={18} color={theme.mutedText} />
      </Pressable>

      <ThemedText type="defaultSemiBold" style={styles.count}>
        {count} seçili
      </ThemedText>

      <Pressable
        onPress={onComplete}
        disabled={count === 0}
        style={[styles.button, { borderColor: theme.border }, count === 0 && styles.buttonDisabled]}
        accessibilityRole="button"
        accessibilityLabel="Seçilenleri tamamla">
        <IconSymbol name="checkmark.circle.fill" size={16} color={theme.success} />
        <ThemedText style={[styles.buttonText, { color: theme.success }]}>Tamamla</ThemedText>
      </Pressable>

      <Pressable
        onPress={onDelete}
        disabled={count === 0}
        style={[styles.button, { borderColor: theme.border }, count === 0 && styles.buttonDisabled]}
        accessibilityRole="button"
        accessibilityLabel="Seçilenleri sil">
        <IconSymbol name="trash.fill" size={16} color={theme.danger} />
        <ThemedText style={[styles.buttonText, { color: theme.danger }]}>Sil</ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  count: {
    flex: 1,
    fontSize: 14,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

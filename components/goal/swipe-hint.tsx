import { Pressable, StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function SwipeHint({ onDismiss }: { onDismiss: () => void }) {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={[styles.container, { backgroundColor: theme.tint + '14', borderColor: theme.tint + '33' }]}>
      <IconSymbol name="hand.draw.fill" size={16} color={theme.tint} />
      <ThemedText style={[styles.text, { color: theme.text }]}>
        İpucu: Kartı sağa kaydırarak tamamla, sola kaydırarak sil.
      </ThemedText>
      <Pressable
        onPress={onDismiss}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="İpucunu kapat">
        <IconSymbol name="xmark" size={16} color={theme.mutedText} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  text: {
    flex: 1,
    fontSize: 12,
  },
});

import { StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function EmptyState({ title, subtitle }: { title: string; subtitle: string }) {
  const theme = Colors[useColorScheme() ?? 'light'];
  return (
    <View style={styles.container}>
      <IconSymbol name="tray.fill" size={40} color={theme.mutedText} />
      <ThemedText type="defaultSemiBold" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText style={[styles.subtitle, { color: theme.mutedText }]}>{subtitle}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    gap: 6,
  },
  title: {
    marginTop: 4,
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 13,
  },
});

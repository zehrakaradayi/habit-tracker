import { StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { quoteOfTheDay } from '@/lib/quotes';

export function QuoteCard() {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={[styles.container, { backgroundColor: theme.tint + '14', borderColor: theme.tint + '33' }]}>
      <IconSymbol name="quote.bubble.fill" size={16} color={theme.tint} />
      <ThemedText style={[styles.text, { color: theme.text }]}>{quoteOfTheDay()}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
  },
});

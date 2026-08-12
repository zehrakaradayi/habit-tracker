import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function PermissionBanner() {
  const theme = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={[styles.container, { backgroundColor: theme.card, borderColor: theme.warning }]}>
      <IconSymbol name="bell.slash.fill" size={18} color={theme.warning} />
      <View style={styles.textContainer}>
        <ThemedText type="defaultSemiBold" style={{ color: theme.warning }}>
          Bildirimler kapalı
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: theme.mutedText }]}>
          Hatırlatmaların çalışması için sistem ayarlarından izin verin.
        </ThemedText>
      </View>
      <Pressable onPress={() => Linking.openSettings()} hitSlop={8}>
        <ThemedText type="link" style={styles.link}>
          Ayarları Aç
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  subtitle: {
    fontSize: 12,
  },
  link: {
    fontSize: 13,
    lineHeight: 16,
  },
});

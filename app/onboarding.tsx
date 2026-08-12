import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol, IconSymbolName } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { saveHasSeenOnboarding } from '@/lib/storage';

interface Highlight {
  icon: IconSymbolName;
  title: string;
  description: string;
}

const HIGHLIGHTS: Highlight[] = [
  {
    icon: 'flag.fill',
    title: 'Hedef belirle',
    description: 'İstediğin kadar hedef oluştur; bitiş tarihi, öncelik ve kategori ekle.',
  },
  {
    icon: 'bell.fill',
    title: 'Zamanında hatırla',
    description: 'Deadline yaklaşınca cihazına local bildirim gelsin, hiçbir şeyi kaçırma.',
  },
  {
    icon: 'flame.fill',
    title: 'Streak’ini büyüt',
    description: 'Her gün en az bir hedef tamamla, serini koru ve rozet kazan.',
  },
];

export default function OnboardingScreen() {
  const theme = Colors[useColorScheme() ?? 'light'];

  const handleStart = async () => {
    await saveHasSeenOnboarding();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <View style={[styles.heroBadge, { backgroundColor: theme.tint }]}>
          <IconSymbol name="flame.fill" size={36} color="#FFFFFF" />
        </View>

        <ThemedText type="title" style={styles.heroTitle}>
          Habit Tracker&apos;a Hoş Geldin
        </ThemedText>
        <ThemedText style={[styles.heroSubtitle, { color: theme.mutedText }]}>
          Verilerin sadece bu cihazda saklanır; hesap veya internet gerekmez.
        </ThemedText>

        <View style={styles.highlights}>
          {HIGHLIGHTS.map((item) => (
            <View key={item.title} style={styles.highlightRow}>
              <View style={[styles.highlightIcon, { backgroundColor: theme.tint + '1A' }]}>
                <IconSymbol name={item.icon} size={20} color={theme.tint} />
              </View>
              <View style={styles.highlightText}>
                <ThemedText type="defaultSemiBold">{item.title}</ThemedText>
                <ThemedText style={[styles.highlightDescription, { color: theme.mutedText }]}>
                  {item.description}
                </ThemedText>
              </View>
            </View>
          ))}
        </View>

        <Pressable
          onPress={handleStart}
          style={[styles.startButton, { backgroundColor: theme.tint }]}
          accessibilityRole="button"
          accessibilityLabel="Başla">
          <ThemedText style={styles.startButtonText}>Başla</ThemedText>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    alignItems: 'center',
  },
  heroBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 26,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 12,
  },
  highlights: {
    width: '100%',
    gap: 20,
    marginTop: 40,
    flex: 1,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  highlightIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: {
    flex: 1,
    gap: 2,
  },
  highlightDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  startButton: {
    width: '100%',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});

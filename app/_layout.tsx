import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { GoalsProvider } from '@/context/goals-context';
import { ThemePreferenceProvider } from '@/context/theme-preference-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemePreferenceProvider>
        <RootLayoutNavigation />
      </ThemePreferenceProvider>
    </GestureHandlerRootView>
  );
}

function RootLayoutNavigation() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <GoalsProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="goal/[id]" options={{ presentation: 'modal', title: 'Hedef' }} />
          <Stack.Screen name="settings" options={{ presentation: 'modal', title: 'Ayarlar' }} />
        </Stack>
        <StatusBar style="auto" />
      </GoalsProvider>
    </ThemeProvider>
  );
}

import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, Share, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useGoals } from '@/context/goals-context';
import { useThemePreference } from '@/context/theme-preference-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemePreference } from '@/lib/storage';

const THEME_OPTIONS: { id: ThemePreference; label: string }[] = [
  { id: 'system', label: 'Sistem' },
  { id: 'light', label: 'Açık' },
  { id: 'dark', label: 'Koyu' },
];

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export default function SettingsScreen() {
  const theme = Colors[useColorScheme() ?? 'light'];
  const { preference, setPreference } = useThemePreference();
  const {
    goals,
    completionsByDate,
    eveningReminder,
    updateEveningReminder,
    quietHours,
    updateQuietHours,
    permissionState,
    requestNotificationPermission,
  } = useGoals();
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showQuietPicker, setShowQuietPicker] = useState<'start' | 'end' | null>(null);
  const [permissionWarning, setPermissionWarning] = useState(false);

  const reminderTime = new Date();
  reminderTime.setHours(eveningReminder.hour, eveningReminder.minute, 0, 0);

  const quietPickerTime = new Date();
  if (showQuietPicker === 'start') {
    quietPickerTime.setHours(quietHours.startHour, quietHours.startMinute, 0, 0);
  } else if (showQuietPicker === 'end') {
    quietPickerTime.setHours(quietHours.endHour, quietHours.endMinute, 0, 0);
  }

  const handleToggleReminder = async (enabled: boolean) => {
    setPermissionWarning(false);
    if (enabled) {
      const status =
        permissionState === 'undetermined' ? await requestNotificationPermission() : permissionState;
      if (status !== 'granted') setPermissionWarning(true);
    }
    updateEveningReminder({ ...eveningReminder, enabled });
  };

  const handleTimeChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (event.type === 'dismissed' || !selected) return;
    updateEveningReminder({ ...eveningReminder, hour: selected.getHours(), minute: selected.getMinutes() });
  };

  const handleQuietTimeChange = (event: DateTimePickerEvent, selected?: Date) => {
    const which = showQuietPicker;
    if (Platform.OS === 'android') setShowQuietPicker(null);
    if (event.type === 'dismissed' || !selected || !which) return;
    updateQuietHours(
      which === 'start'
        ? { ...quietHours, startHour: selected.getHours(), startMinute: selected.getMinutes() }
        : { ...quietHours, endHour: selected.getHours(), endMinute: selected.getMinutes() }
    );
  };

  const handleExport = async () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      goals,
      completionsByDate,
    };
    try {
      await Share.share({
        title: 'Habit Tracker Yedek',
        message: JSON.stringify(payload, null, 2),
      });
    } catch {
      Alert.alert('Dışa aktarılamadı', 'Yedek paylaşılırken bir sorun oluştu.');
    }
  };

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <ThemedText type="title" style={styles.headerTitle}>
            Ayarlar
          </ThemedText>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Kapat">
            <IconSymbol name="xmark" size={22} color={theme.mutedText} />
          </Pressable>
        </View>

        <View style={styles.field}>
          <ThemedText style={styles.label}>Görünüm</ThemedText>
          <View style={[styles.segmented, { borderColor: theme.border }]}>
            {THEME_OPTIONS.map((option) => {
              const selected = preference === option.id;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setPreference(option.id)}
                  style={[styles.segment, selected && { backgroundColor: theme.tint }]}>
                  <ThemedText
                    style={[styles.segmentText, selected && styles.segmentTextSelected]}>
                    {option.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.field}>
          <View style={styles.row}>
            <View style={styles.labelWithHint}>
              <ThemedText style={styles.label}>Akşam Streak Hatırlatması</ThemedText>
              <ThemedText style={[styles.hint, { color: theme.mutedText }]}>
                O gün hiç hedef tamamlanmadıysa belirlediğin saatte hatırlatma gönderilir.
              </ThemedText>
            </View>
            <Switch
              value={eveningReminder.enabled}
              onValueChange={handleToggleReminder}
              accessibilityLabel="Akşam streak hatırlatması"
            />
          </View>
          {eveningReminder.enabled && (
            <Pressable
              onPress={() => setShowTimePicker(true)}
              style={[styles.chip, { borderColor: theme.border }]}>
              <IconSymbol name="bell.fill" size={16} color={theme.tint} />
              <ThemedText>
                {pad(eveningReminder.hour)}:{pad(eveningReminder.minute)}
              </ThemedText>
            </Pressable>
          )}
          {permissionWarning && (
            <View style={styles.fieldMessage}>
              <IconSymbol name="exclamationmark.triangle.fill" size={13} color={theme.warning} />
              <ThemedText style={[styles.warningText, { color: theme.warning }]}>
                Bildirim izni verilmedi. Ayarlar&apos;dan izin verene kadar bu hatırlatma gönderilmeyecek.
              </ThemedText>
            </View>
          )}
          {showTimePicker && (
            <DateTimePicker
              value={reminderTime}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleTimeChange}
            />
          )}
          {Platform.OS === 'ios' && showTimePicker && (
            <Pressable onPress={() => setShowTimePicker(false)} style={styles.doneButton}>
              <ThemedText type="link">Bitti</ThemedText>
            </Pressable>
          )}
        </View>

        <View style={styles.field}>
          <View style={styles.row}>
            <View style={styles.labelWithHint}>
              <ThemedText style={styles.label}>Sessiz Saatler</ThemedText>
              <ThemedText style={[styles.hint, { color: theme.mutedText }]}>
                Bu aralıkta bildirim gelmez; zamanı gelen bildirim aralığın bitişine ertelenir.
              </ThemedText>
            </View>
            <Switch
              value={quietHours.enabled}
              onValueChange={(enabled) => updateQuietHours({ ...quietHours, enabled })}
              accessibilityLabel="Sessiz saatler"
            />
          </View>
          {quietHours.enabled && (
            <View style={styles.row}>
              <Pressable
                onPress={() => setShowQuietPicker('start')}
                style={[styles.chip, { borderColor: theme.border }]}
                accessibilityRole="button"
                accessibilityLabel={`Başlangıç saati: ${pad(quietHours.startHour)}:${pad(quietHours.startMinute)}`}>
                <ThemedText>
                  Başlangıç {pad(quietHours.startHour)}:{pad(quietHours.startMinute)}
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={() => setShowQuietPicker('end')}
                style={[styles.chip, { borderColor: theme.border }]}
                accessibilityRole="button"
                accessibilityLabel={`Bitiş saati: ${pad(quietHours.endHour)}:${pad(quietHours.endMinute)}`}>
                <ThemedText>
                  Bitiş {pad(quietHours.endHour)}:{pad(quietHours.endMinute)}
                </ThemedText>
              </Pressable>
            </View>
          )}
          {showQuietPicker && (
            <DateTimePicker
              value={quietPickerTime}
              mode="time"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleQuietTimeChange}
            />
          )}
          {Platform.OS === 'ios' && showQuietPicker && (
            <Pressable onPress={() => setShowQuietPicker(null)} style={styles.doneButton}>
              <ThemedText type="link">Bitti</ThemedText>
            </Pressable>
          )}
        </View>

        <View style={styles.field}>
          <ThemedText style={styles.label}>Veri Yedekleme</ThemedText>
          <ThemedText style={[styles.hint, { color: theme.mutedText }]}>
            Tüm hedeflerini ve streak geçmişini JSON olarak dışa aktar; Dosyalar, Notlar veya Mail&apos;e
            kaydedebilirsin. Uygulama backend kullanmadığı için tek yedekleme yolu budur.
          </ThemedText>
          <Pressable
            onPress={handleExport}
            style={[styles.exportButton, { borderColor: theme.border }]}>
            <IconSymbol name="square.and.arrow.up" size={16} color={theme.tint} />
            <ThemedText style={{ color: theme.tint, fontWeight: '600' }}>Verilerini Dışa Aktar</ThemedText>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    padding: 20,
    gap: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
  },
  field: {
    gap: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  labelWithHint: {
    flex: 1,
    gap: 4,
    marginRight: 12,
  },
  hint: {
    fontSize: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  segmented: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
  },
  segmentTextSelected: {
    color: '#fff',
  },
  fieldMessage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  warningText: {
    fontSize: 12,
    flexShrink: 1,
  },
  chip: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  doneButton: {
    alignSelf: 'flex-end',
  },
  exportButton: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});

import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useGoals } from '@/context/goals-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { CATEGORIES } from '@/lib/categories';
import { formatDate, formatTime } from '@/lib/date';
import { Priority, PRIORITIES } from '@/lib/priority';
import { GoalInput } from '@/lib/types';

function FieldMessage({ text, color }: { text: string; color: string }) {
  return (
    <View style={styles.fieldMessage}>
      <IconSymbol name="exclamationmark.triangle.fill" size={13} color={color} />
      <ThemedText style={[styles.error, { color }]}>{text}</ThemedText>
    </View>
  );
}

function defaultDeadline(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setSeconds(0, 0);
  return d;
}

export default function GoalFormScreen() {
  const theme = Colors[useColorScheme() ?? 'light'];
  const { id, title: prefillTitle } = useLocalSearchParams<{ id: string; title?: string }>();
  const { goals, addGoal, updateGoal, permissionState, requestNotificationPermission, isReminderInPast } =
    useGoals();

  const existing = useMemo(() => goals.find((g) => g.id === id), [goals, id]);
  const isEdit = !!existing;

  const [title, setTitle] = useState(existing?.title ?? prefillTitle ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [deadline, setDeadline] = useState<Date>(
    existing ? new Date(existing.deadline) : defaultDeadline()
  );
  const [reminderEnabled, setReminderEnabled] = useState(existing?.reminderDaysBefore != null);
  const [reminderDays, setReminderDays] = useState(existing?.reminderDaysBefore ?? 1);
  const [priority, setPriority] = useState<Priority>(existing?.priority ?? 'medium');
  const [category, setCategory] = useState<string | null>(existing?.category ?? null);
  const [showPicker, setShowPicker] = useState<'date' | 'time' | null>(null);
  const [errors, setErrors] = useState<{ title?: string; deadline?: string; reminder?: string }>({});
  const [permissionWarning, setPermissionWarning] = useState(false);

  const handleToggleReminder = async (value: boolean) => {
    setReminderEnabled(value);
    setPermissionWarning(false);
    if (value) {
      const status =
        permissionState === 'undetermined' ? await requestNotificationPermission() : permissionState;
      if (status !== 'granted') setPermissionWarning(true);
    }
  };

  const handleDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowPicker(null);
    if (event.type === 'dismissed' || !selected) return;
    const next = new Date(deadline);
    next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    setDeadline(next);
  };

  const handleTimeChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setShowPicker(null);
    if (event.type === 'dismissed' || !selected) return;
    const next = new Date(deadline);
    next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    setDeadline(next);
  };

  const handleSave = async () => {
    const nextErrors: typeof errors = {};
    if (!title.trim()) nextErrors.title = 'Başlık zorunlu.';
    if (deadline.getTime() <= Date.now()) nextErrors.deadline = 'Bitiş tarihi geçmişte olamaz.';
    if (reminderEnabled && !nextErrors.deadline && isReminderInPast(deadline.toISOString(), reminderDays)) {
      nextErrors.reminder = 'Hatırlatma zamanı geçmişte kalıyor; gün sayısını azaltın veya tarihi ileri alın.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const input: GoalInput = {
      title: title.trim(),
      description: description.trim() || null,
      deadline: deadline.toISOString(),
      reminderDaysBefore: reminderEnabled ? reminderDays : null,
      priority,
      category,
    };

    if (isEdit) {
      await updateGoal(existing.id, input);
    } else {
      await addGoal(input);
    }
    router.back();
  };

  return (
    <SafeAreaView style={styles.flex} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.headerRow}>
            <ThemedText type="title" style={styles.headerTitle}>
              {isEdit ? 'Hedefi Düzenle' : 'Yeni Hedef'}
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
            <ThemedText style={styles.label}>Başlık</ThemedText>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Örn. Kitap bitir"
              placeholderTextColor={theme.mutedText}
              style={[styles.input, { borderColor: errors.title ? theme.danger : theme.border, color: theme.text }]}
            />
            {!!errors.title && <FieldMessage text={errors.title} color={theme.danger} />}
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Açıklama (opsiyonel)</ThemedText>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Detay ekle"
              placeholderTextColor={theme.mutedText}
              multiline
              style={[styles.input, styles.multiline, { borderColor: theme.border, color: theme.text }]}
            />
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Bitiş Tarihi</ThemedText>
            <View style={styles.row}>
              <Pressable
                onPress={() => setShowPicker('date')}
                style={[styles.chip, { borderColor: errors.deadline ? theme.danger : theme.border }]}
                accessibilityRole="button"
                accessibilityLabel={`Bitiş tarihi: ${formatDate(deadline.toISOString())}`}>
                <IconSymbol name="calendar" size={16} color={theme.tint} />
                <ThemedText>{formatDate(deadline.toISOString())}</ThemedText>
              </Pressable>
              <Pressable
                onPress={() => setShowPicker('time')}
                style={[styles.chip, { borderColor: errors.deadline ? theme.danger : theme.border }]}
                accessibilityRole="button"
                accessibilityLabel={`Bitiş saati: ${formatTime(deadline.toISOString())}`}>
                <ThemedText>{formatTime(deadline.toISOString())}</ThemedText>
              </Pressable>
            </View>
            {!!errors.deadline && <FieldMessage text={errors.deadline} color={theme.danger} />}
            {showPicker === 'date' && (
              <DateTimePicker
                value={deadline}
                mode="date"
                display={Platform.OS === 'ios' ? 'inline' : 'default'}
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}
            {showPicker === 'time' && (
              <DateTimePicker
                value={deadline}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleTimeChange}
              />
            )}
            {Platform.OS === 'ios' && showPicker && (
              <Pressable onPress={() => setShowPicker(null)} style={styles.doneButton}>
                <ThemedText type="link">Bitti</ThemedText>
              </Pressable>
            )}
          </View>

          <View style={styles.field}>
            <View style={styles.row}>
              <ThemedText style={styles.label}>Hatırlatma</ThemedText>
              <Switch
                value={reminderEnabled}
                onValueChange={handleToggleReminder}
                accessibilityLabel="Hatırlatma"
              />
            </View>
            {reminderEnabled && (
              <>
                <View style={[styles.row, styles.stepperRow]}>
                  <Pressable
                    onPress={() => setReminderDays((d) => Math.max(0, d - 1))}
                    style={[styles.stepperButton, { borderColor: theme.border }]}
                    accessibilityRole="button"
                    accessibilityLabel="Hatırlatma gününü azalt">
                    <ThemedText type="defaultSemiBold">−</ThemedText>
                  </Pressable>
                  <ThemedText style={styles.stepperValue}>
                    {reminderDays === 0 ? 'Aynı gün' : `${reminderDays} gün önce`}
                  </ThemedText>
                  <Pressable
                    onPress={() => setReminderDays((d) => Math.min(30, d + 1))}
                    style={[styles.stepperButton, { borderColor: theme.border }]}
                    accessibilityRole="button"
                    accessibilityLabel="Hatırlatma gününü artır">
                    <ThemedText type="defaultSemiBold">+</ThemedText>
                  </Pressable>
                </View>
                {!!errors.reminder && <FieldMessage text={errors.reminder} color={theme.danger} />}
                {permissionWarning && (
                  <FieldMessage
                    text="Bildirim izni verilmedi. Ayarlar'dan izin verene kadar hatırlatma gönderilmeyecek."
                    color={theme.warning}
                  />
                )}
              </>
            )}
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Öncelik</ThemedText>
            <View style={styles.chipsRow}>
              {PRIORITIES.map((p) => {
                const selected = priority === p.id;
                return (
                  <Pressable
                    key={p.id}
                    onPress={() => setPriority(p.id)}
                    style={[
                      styles.pill,
                      { borderColor: theme.border },
                      selected && { backgroundColor: theme.tint, borderColor: theme.tint },
                    ]}>
                    <ThemedText style={selected ? styles.pillTextSelected : undefined}>{p.label}</ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <ThemedText style={styles.label}>Kategori (opsiyonel)</ThemedText>
            <View style={styles.chipsRow}>
              <Pressable
                onPress={() => setCategory(null)}
                style={[
                  styles.pill,
                  { borderColor: theme.border },
                  category === null && { backgroundColor: theme.tint, borderColor: theme.tint },
                ]}>
                <ThemedText style={category === null ? styles.pillTextSelected : undefined}>Yok</ThemedText>
              </Pressable>
              {CATEGORIES.map((c) => {
                const selected = category === c.id;
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => setCategory(c.id)}
                    style={[
                      styles.pill,
                      { borderColor: selected ? c.color : theme.border },
                      selected && { backgroundColor: c.color + '22' },
                    ]}>
                    <View style={[styles.categoryDot, { backgroundColor: c.color }]} />
                    <ThemedText style={selected ? { color: c.color, fontWeight: '700' } : undefined}>
                      {c.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable onPress={handleSave} style={[styles.saveButton, { backgroundColor: theme.tint }]}>
            <ThemedText style={styles.saveButtonText}>{isEdit ? 'Kaydet' : 'Hedefi Oluştur'}</ThemedText>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    padding: 20,
    gap: 20,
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
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  error: {
    fontSize: 12,
    flexShrink: 1,
  },
  fieldMessage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  doneButton: {
    alignSelf: 'flex-end',
  },
  stepperRow: {
    justifyContent: 'flex-start',
    gap: 16,
  },
  stepperButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    minWidth: 100,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pillTextSelected: {
    color: '#fff',
    fontWeight: '700',
  },
  categoryDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  saveButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});

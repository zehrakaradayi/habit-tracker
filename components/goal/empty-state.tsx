import { Pressable, StyleSheet, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface EmptyStateProps {
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  templates?: string[];
  onTemplatePress?: (title: string) => void;
}

export function EmptyState({
  title,
  subtitle,
  actionLabel,
  onAction,
  templates,
  onTemplatePress,
}: EmptyStateProps) {
  const theme = Colors[useColorScheme() ?? 'light'];
  return (
    <View style={styles.container}>
      <View style={styles.illustration}>
        <View style={[styles.accentDot, styles.accentDotTop, { backgroundColor: theme.warning + '33' }]} />
        <View style={[styles.accentDot, styles.accentDotBottom, { backgroundColor: theme.success + '33' }]} />
        <View style={[styles.badge, { backgroundColor: theme.tint + '1A' }]}>
          <View style={[styles.badgeInner, { backgroundColor: theme.tint + '26' }]}>
            <IconSymbol name="flag.fill" size={32} color={theme.tint} />
          </View>
        </View>
      </View>

      <ThemedText type="defaultSemiBold" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText style={[styles.subtitle, { color: theme.mutedText }]}>{subtitle}</ThemedText>
      {!!actionLabel && !!onAction && (
        <Pressable onPress={onAction} style={[styles.button, { backgroundColor: theme.tint }]}>
          <IconSymbol name="plus" size={16} color="#fff" />
          <ThemedText style={styles.buttonText}>{actionLabel}</ThemedText>
        </Pressable>
      )}

      {!!templates && templates.length > 0 && !!onTemplatePress && (
        <View style={styles.templates}>
          <ThemedText style={[styles.templatesLabel, { color: theme.mutedText }]}>
            veya hazır bir öneriyle başla
          </ThemedText>
          <View style={styles.templateChips}>
            {templates.map((template) => (
              <Pressable
                key={template}
                onPress={() => onTemplatePress(template)}
                style={[styles.templateChip, { borderColor: theme.border }]}>
                <ThemedText style={styles.templateChipText}>{template}</ThemedText>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
    gap: 6,
  },
  illustration: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  badge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accentDot: {
    position: 'absolute',
    borderRadius: 999,
  },
  accentDotTop: {
    width: 22,
    height: 22,
    top: 4,
    right: 10,
  },
  accentDotBottom: {
    width: 14,
    height: 14,
    bottom: 10,
    left: 6,
  },
  title: {
    marginTop: 4,
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 13,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  templates: {
    alignItems: 'center',
    marginTop: 20,
    gap: 10,
  },
  templatesLabel: {
    fontSize: 12,
  },
  templateChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  templateChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  templateChipText: {
    fontSize: 13,
  },
});

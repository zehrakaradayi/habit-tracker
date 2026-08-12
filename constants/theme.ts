/**
 * App color system. A warm violet identity (goal-focused, distinct from the
 * amber "streak flame" accent) with dedicated tokens per role. Every text/
 * background and text/successMuted pairing is WCAG AA verified (4.5:1 body
 * text, 3:1 icons) in both themes. `strongForeground` is the readable
 * foreground for solid success/danger fills (badges, swipe actions) — in
 * dark mode a bright pastel success/danger reads better on near-black
 * background than white does on the pastel fill itself, so this token
 * flips to a near-black color there instead of white.
 */

import { Platform } from 'react-native';

const tintColorLight = '#6D53E8';
const tintColorDark = '#7451F0';

export const Colors = {
  light: {
    text: '#1D1B29',
    background: '#FBF9FF',
    tint: tintColorLight,
    icon: '#6F6A85',
    tabIconDefault: '#6F6A85',
    tabIconSelected: tintColorLight,
    card: '#F4F1FB',
    border: '#E3DEF2',
    mutedText: '#6F6A85',
    success: '#0C7A50',
    successMuted: '#E5F7ED',
    danger: '#C92A36',
    warning: '#B04E12',
    strongForeground: '#FFFFFF',
    /** Tint variant for placement on an inverted (dark) surface, e.g. the toast/snackbar. */
    inverseTint: '#C4B5FD',
  },
  dark: {
    text: '#F1EEFB',
    background: '#131022',
    tint: tintColorDark,
    icon: '#A79FC4',
    tabIconDefault: '#A79FC4',
    tabIconSelected: tintColorDark,
    card: '#1E1A33',
    border: '#332C52',
    mutedText: '#A79FC4',
    success: '#34D399',
    successMuted: '#173327',
    danger: '#F87171',
    warning: '#FBA35C',
    strongForeground: '#131022',
    inverseTint: '#5B3FD9',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
export type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'chevron.left': 'chevron-left',
  plus: 'add',
  xmark: 'close',
  'checkmark.circle.fill': 'check-circle',
  circle: 'radio-button-unchecked',
  'trash.fill': 'delete',
  pencil: 'edit',
  'arrow.uturn.backward': 'undo',
  'exclamationmark.triangle.fill': 'warning',
  'bell.fill': 'notifications',
  'bell.slash.fill': 'notifications-off',
  calendar: 'event',
  'flame.fill': 'local-fire-department',
  'trophy.fill': 'emoji-events',
  'tray.fill': 'inbox',
  'flag.fill': 'flag',
  'chart.bar.fill': 'bar-chart',
  'gearshape.fill': 'settings',
  'line.3.horizontal.decrease.circle': 'filter-list',
  'arrow.up.arrow.down': 'swap-vert',
  magnifyingglass: 'search',
  'square.and.arrow.up': 'share',
  'quote.bubble.fill': 'format-quote',
  'hand.draw.fill': 'swipe',
  'sun.max.fill': 'wb-sunny',
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}

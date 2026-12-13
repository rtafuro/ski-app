import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';

/** Altezza della pillola della tab bar. */
export const TAB_BAR_HEIGHT = 64;
/** Distanza della pillola dal bordo inferiore (sopra la safe area). */
const TAB_BAR_GAP = 8;

/** Spazio in basso occupato dalla tab bar flottante: da usare come padding/offset negli schermi delle tab. */
export function useTabBarSpace(): number {
  const insets = useSafeAreaInsets();
  return insets.bottom + TAB_BAR_GAP + TAB_BAR_HEIGHT;
}

/**
 * Tab bar flottante "glass".
 * iOS: sfocatura nativa. Android: vetro semitrasparente, perché la sfocatura di expo-blur
 * richiede un BlurTargetView attorno al contenuto (qui gli schermi del navigatore e la mappa GL).
 */
export function GlassTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View pointerEvents="box-none" style={[styles.wrapper, { bottom: insets.bottom + TAB_BAR_GAP }]}>
      <View style={styles.bar}>
        {Platform.OS === 'ios' ? (
          <BlurView tint="systemChromeMaterialDark" intensity={80} style={StyleSheet.absoluteFill} />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.androidGlass]} />
        )}

        {state.routes.map((route, index) => {
          const focused = index === state.index;
          const { options } = descriptors[route.key];
          const label = options.title ?? route.name;
          const color = focused ? colors.accent : colors.snowMuted;
          const badge = options.tabBarBadge;

          function onPress() {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              void Haptics.selectionAsync();
              navigateToTab(route.key);
            }
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              style={styles.item}
            >
              <View style={[styles.pill, focused && styles.pillActive]}>
                {options.tabBarIcon?.({ focused, color, size: 22 })}
                {badge != null && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{badge}</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.label, { color }]} numberOfLines={1}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: 16, right: 16 },
  bar: {
    height: TAB_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderRadius: TAB_BAR_HEIGHT / 2,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassBorder,
  },
  androidGlass: { backgroundColor: 'rgba(7, 19, 31, 0.82)' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pill: { paddingHorizontal: 16, paddingVertical: 4, borderRadius: 14 },
  pillActive: { backgroundColor: 'rgba(127, 212, 255, 0.16)' },
  label: { fontSize: 11, fontWeight: '600' },
  badge: {
    position: 'absolute',
    top: -2,
    right: 6,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: '#E5484D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.snow, fontSize: 11, fontWeight: '700' },
});

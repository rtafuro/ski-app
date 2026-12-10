import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/constants/theme';

import type { MapMode } from './types';

type MapModeButtonProps = {
  mode: MapMode;
  onPress: () => void;
};

export function MapModeButton({ mode, onPress }: MapModeButtonProps) {
  const target = mode === '2d' ? '3D' : '2D';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Passa alla vista ${target}`}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{target}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(7, 19, 31, 0.8)',
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  label: { color: colors.snow, fontSize: 15, fontWeight: '700' },
});
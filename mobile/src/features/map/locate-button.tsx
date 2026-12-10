import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';

type LocateButtonProps = {
  following: boolean;
  onPress: () => void;
};

/**
 * Mirino che diventa azzurro quando la mappa segue l'andamento dell'utente.
 */
export function LocateButton({ following, onPress }: LocateButtonProps) {
  const tint = following ? colors.accent : colors.snow;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Centra sulla mia posizione"
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <View style={[styles.ring, { borderColor: tint }]}>
        <View style={[styles.dot, { backgroundColor: tint }]} />
      </View>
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
  ring: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
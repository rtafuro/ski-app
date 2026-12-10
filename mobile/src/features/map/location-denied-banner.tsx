import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';

/** Avviso mostrato sopra la mappa quando l'utente ha negato il permesso della posizione. */
export function LocationDeniedBanner() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.banner, { top: insets.top + 72 }]}>
      <Text style={styles.text}>
        Posizione non disponibile: attivala per vederti sulla mappa.
      </Text>
      <Pressable onPress={() => Linking.openSettings()} hitSlop={8}>
          <Text style={styles.action}>
            Apri Impostazioni
          </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: 16,
    right: 16,
    padding: 14,
    gap: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(7, 19, 31, 0.9)',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  text: { color: colors.snow, fontSize: 14 },
  action: { color: colors.accent, fontSize: 14, fontWeight: '600' },
});
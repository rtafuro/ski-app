import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';
import type { SkiMapProps } from './types';

/** Sul web MapLibre nativo non esiste: mostra solo un avviso (le props sono ignorate). */
export function SkiMap(_props: SkiMapProps) {
  return (
    <View style={styles.root}>
      <Text style={styles.text}>La mappa è disponibile nell'app per Android e iPhone.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', padding: 24 },
  text: { color: colors.snowMuted, textAlign: 'center' },
});

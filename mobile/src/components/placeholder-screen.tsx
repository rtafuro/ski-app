import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';

/** Schermata provvisoria per le pagine non ancora costruite. */
export function PlaceholderScreen({ title, note }: { title: string; note: string }) {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.note}>{note}</Text>
      <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
        <Text style={styles.back}>Indietro</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, backgroundColor: colors.night },
  title: { color: colors.snow, fontSize: 28, fontWeight: '700' },
  note: { color: colors.snowMuted, fontSize: 15, textAlign: 'center' },
  back: { color: colors.accent, fontSize: 16, marginTop: 16 },
});

import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';

export default function RegisterScreen() {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>Registrati</Text>
      <Pressable onPress={() => router.back()} hitSlop={8}>
        <Text style={styles.back}>Indietro</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: colors.night },
  title: { color: colors.snow, fontSize: 28, fontWeight: '700' },
  back: { color: colors.accent, fontSize: 16 },
});

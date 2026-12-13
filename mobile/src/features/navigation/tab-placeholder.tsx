import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';
import { useTabBarSpace } from './glass-tab-bar';

type TabPlaceholderProps = {
  title: string;
  description: string;
  icon: ComponentProps<typeof Ionicons>['name'];
};

/** Schermo provvisorio per le tab non ancora implementate. */
export function TabPlaceholder({ title, description, icon }: TabPlaceholderProps) {
  const insets = useSafeAreaInsets();
  const tabBarSpace = useTabBarSpace();

  return (
    <View style={[styles.root, { paddingTop: insets.top + 16, paddingBottom: tabBarSpace + 16 }]}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.center}>
        <Ionicons name={icon} size={48} color={colors.snowMuted} />
        <Text style={styles.description}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night, paddingHorizontal: 20 },
  title: { color: colors.snow, fontSize: 28, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  description: { color: colors.snowMuted, fontSize: 15, textAlign: 'center', maxWidth: 280 },
});

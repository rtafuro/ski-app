import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';
import type { Friend } from './types';

type FriendAvatarProps = {
  friend: Friend;
  size?: number;
  /* Bordo bianco: serve sulla mappa, che è chiara. */
  outlined?: boolean;
  /* Grigio: amico offline, posizione non aggiornata. */
  dimmed?: boolean;
  /* Pallino verde se è online (in chat non serve). */
  showStatus?: boolean;
};

/** Cerchio con l'iniziale e il pallino verde se è online. */
export function FriendAvatar({ friend, size = 40, outlined = false, dimmed = false, showStatus = true }: FriendAvatarProps) {
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: dimmed ? DIMMED_COLOR : friend.color },
        outlined && styles.outlined,
      ]}
    >
      <Text style={[styles.initial, { fontSize: size * 0.42 }]}>{friend.name.charAt(0).toUpperCase()}</Text>
      {showStatus && friend.online && <View style={styles.online} />}
    </View>
  );
}

/** Colore degli amici offline. */
const DIMMED_COLOR = '#7C8794';

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  outlined: { borderWidth: 2, borderColor: colors.snow },
  initial: { color: colors.snow, fontWeight: '700' },
  online: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#3DDC84',
    borderWidth: 2,
    borderColor: colors.night,
  },
});

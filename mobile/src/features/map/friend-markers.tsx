import { useMemo } from 'react';
import { Marker } from '@maplibre/maplibre-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';
import { FriendAvatar } from '@/features/friends/friend-avatar';
import type { Friend } from '@/features/friends/types';
import { formatTimeAgo } from '@/constants/time';
import { useSmoothPositions } from './use-smooth-positions';

type LocatedFriend = Friend & { position: [number, number] };

/** Dimensione dell'avatar sulla mappa. */
const AVATAR_SIZE = 32;

type FriendMarkersProps = {
  friends: Friend[];
  onPress: (friend: Friend) => void;
};

/**
 * Avatar degli amici nel punto in cui si trovano.
 * Online: si muovono in modo fluido. Offline: grigi, fermi sull'ultima posizione, con "visto … fa".
 */
export function FriendMarkers({ friends, onPress }: FriendMarkersProps) {
  // Offline prima: vengono disegnati sotto, così non coprono mai un amico attivo.
  const located = useMemo(
    () =>
      friends
        .filter((f): f is LocatedFriend => f.position !== null)
        .sort((a, b) => Number(a.online) - Number(b.online)),
    [friends],
  );
  // Nuovo oggetto solo quando arrivano posizioni nuove: fa partire l'animazione.
  const targets = useMemo(() => Object.fromEntries(located.map((f) => [f.id, f.position])), [located]);
  const positions = useSmoothPositions(targets);

  return located.map((friend) => (
    <Marker
      key={friend.id}
      id={`friend-${friend.id}`}
      lngLat={positions[friend.id] ?? friend.position}
      // Il centro dell'avatar coincide con la posizione reale:
      // online → avatar sopra al nome; offline → avatar a sinistra dell'etichetta.
      anchor={friend.online ? 'top' : 'left'}
      offset={friend.online ? [0, -AVATAR_SIZE / 2] : [-AVATAR_SIZE / 2, 0]}
      onPress={(e) => {
        e.stopPropagation(); // non far espandere la mappa
        onPress(friend);
      }}
    >
      {friend.online ? (
        <View style={styles.column}>
          <FriendAvatar friend={friend} size={AVATAR_SIZE} outlined />
          <Text style={styles.name}>{friend.name}</Text>
        </View>
      ) : (
        <View style={styles.row}>
          <FriendAvatar friend={friend} size={AVATAR_SIZE} outlined dimmed />
          <Text style={[styles.name, styles.lastSeen]}>
            {friend.name} · visto {formatTimeAgo(friend.updatedAt)}
          </Text>
        </View>
      )}
    </Marker>
  ));
}

const styles = StyleSheet.create({
  column: { alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: {
    marginTop: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    overflow: 'hidden',
    color: colors.snow,
    backgroundColor: 'rgba(7, 19, 31, 0.8)',
    fontSize: 11,
    fontWeight: '700',
  },
  lastSeen: { marginTop: 0, color: colors.snowMuted },
});

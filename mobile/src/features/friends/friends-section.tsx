import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';
import { distanceKm, formatDistance } from '@/constants/geo';
import { formatTimeAgo } from '@/constants/time';
import { ChatButton } from '@/features/chat/chat-button';
import { FriendAvatar } from './friend-avatar';
import type { Friend } from './types';

type FriendsSectionProps = {
  friends: Friend[];
  here: [number, number] | null;
  /* Tocco sulla riga: centra l'amico sulla mappa. */
  onFocus: (friend: Friend) => void;
  onOpenChat: (friend: Friend) => void;
  /* Messaggi non letti nella chat con l'amico. */
  unreadFor: (friend: Friend) => number;
};

/** Lista degli amici: prima gli online, poi gli altri. */
export function FriendsSection({ friends, here, onFocus, onOpenChat, unreadFor }: FriendsSectionProps) {
  const sorted = [...friends].sort((a, b) => Number(b.online) - Number(a.online) || b.updatedAt - a.updatedAt);
  const onlineCount = friends.filter((f) => f.online).length;

  return (
    <View style={styles.section}>
      <Text style={styles.title}>
        Amici sulle piste <Text style={styles.count}>· {onlineCount} online</Text>
      </Text>

      {sorted.map((friend) => {
        const distance = here && friend.position ? formatDistance(distanceKm(here, friend.position)) : null;
        const subtitle = friend.online
          ? [distance, formatTimeAgo(friend.updatedAt)].filter(Boolean).join(' · ')
          : `offline da ${formatTimeAgo(friend.updatedAt).replace(' fa', '')}`;

        return (
          <Pressable
            key={friend.id}
            onPress={() => onFocus(friend)}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
          >
            <FriendAvatar friend={friend} />
            <View style={styles.rowText}>
              <Text style={styles.name}>{friend.name}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            <ChatButton label={`Chat con ${friend.name}`} unread={unreadFor(friend)} onPress={() => onOpenChat(friend)} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginHorizontal: 16, marginTop: 20 },
  title: { color: colors.snowMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginBottom: 8 },
  count: { color: colors.snowMuted, fontWeight: '400' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderRadius: 12 },
  rowPressed: { backgroundColor: colors.glass },
  rowText: { flex: 1 },
  name: { color: colors.snow, fontSize: 16, fontWeight: '600' },
  subtitle: { color: colors.snowMuted, fontSize: 13, marginTop: 2 },
});

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';
import { ChatButton } from '@/features/chat/chat-button';
import { FriendAvatar } from '@/features/friends/friend-avatar';
import type { Friend } from '@/features/friends/types';
import type { Group } from './types';

const AVATAR_SIZE = 32;
/** Avatar con il bordo che lo separa da quello sotto. */
const OUTER_SIZE = AVATAR_SIZE + 4;
/** Quanti avatar sovrapposti mostrare al massimo per gruppo. */
const MAX_AVATARS = 3;

type GroupsSectionProps = {
  groups: Group[];
  /* Per avatar e stato online dei membri. */
  friends: Friend[];
  onOpenChat: (group: Group) => void;
  /* Messaggi non letti nella chat del gruppo. */
  unreadFor: (group: Group) => number;
};

/** I miei gruppi: tocco sulla riga o sul pulsante → chat del gruppo. */
export function GroupsSection({ groups, friends, onOpenChat, unreadFor }: GroupsSectionProps) {
  if (groups.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.title}>I miei gruppi</Text>

      {groups.map((group) => {
        const members = group.memberIds
          .map((id) => friends.find((f) => f.id === id))
          .filter((f): f is Friend => f !== undefined);
        const online = members.filter((m) => m.online).length;

        return (
          <Pressable
            key={group.id}
            onPress={() => onOpenChat(group)}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
          >
            <View style={[styles.avatars, { width: OUTER_SIZE + (Math.max(Math.min(members.length, MAX_AVATARS), 1) - 1) * 18 }]}>
              {members.slice(0, MAX_AVATARS).map((m, i) => (
                <View key={m.id} style={[styles.stacked, { left: i * 18, zIndex: MAX_AVATARS - i }]}>
                  <FriendAvatar friend={m} size={AVATAR_SIZE} dimmed={!m.online} showStatus={false} />
                </View>
              ))}
            </View>
            <View style={styles.rowText}>
              <Text style={styles.name} numberOfLines={1}>{group.name}</Text>
              <Text style={styles.subtitle}>
                {online} su {members.length} sulle piste
              </Text>
            </View>
            <ChatButton label={`Chat di ${group.name}`} unread={unreadFor(group)} onPress={() => onOpenChat(group)} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginHorizontal: 16, marginTop: 20 },
  title: { color: colors.snowMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderRadius: 12 },
  rowPressed: { backgroundColor: colors.glass },
  avatars: { height: OUTER_SIZE },
  stacked: { position: 'absolute', top: 0, borderRadius: OUTER_SIZE / 2, borderWidth: 2, borderColor: colors.night },
  rowText: { flex: 1 },
  name: { color: colors.snow, fontSize: 16, fontWeight: '600' },
  subtitle: { color: colors.snowMuted, fontSize: 13, marginTop: 2 },
});

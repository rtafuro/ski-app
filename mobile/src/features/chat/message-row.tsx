import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';
import { formatTimeAgo } from '@/constants/time';
import { FriendAvatar } from '@/features/friends/friend-avatar';
import { FRIENDS_BY_ID } from '@/features/friends/mock-friends';
import { formatAudioDuration, messagePreview, senderLabel } from './channels';
import { SwipeToReply } from './swipe-to-reply';
import type { Message } from './types';
import { Waveform } from './waveform';
import { ME_ID } from './types';

const AVATAR_SIZE = 28;

type MessageRowProps = {
  message: Message;
  /* Messaggio a cui risponde (null se non esiste più o non è una risposta). */
  repliedTo: Message | null;
  /* Nome del mittente sopra la bolla: primo di una serie nella chat di gruppo. */
  showName: boolean;
  /* Avatar a sinistra: 'show' sull'ultimo di una serie, 'space' sugli altri, 'none' fuori dal gruppo. */
  avatar: 'show' | 'space' | 'none';
  playing: boolean;
  highlighted: boolean;
  onPlayPress: () => void;
  onReply: () => void;
  onQuotePress: (messageId: string) => void;
};

/** Un messaggio nella chat: i miei a destra, quelli degli altri a sinistra. */
export function MessageRow({
  message,
  repliedTo,
  showName,
  avatar,
  playing,
  highlighted,
  onPlayPress,
  onReply,
  onQuotePress,
}: MessageRowProps) {
  const mine = message.senderId === ME_ID;
  const sender = FRIENDS_BY_ID[message.senderId];

  function reply() {
    void Haptics.selectionAsync();
    onReply();
  }

  const meta = (
    <Text style={[styles.meta, mine && styles.metaMine]}>
      {formatTimeAgo(message.createdAt)}
    </Text>
  );

  const quote = message.replyToId && (
    <Pressable
      onPress={() => repliedTo && onQuotePress(repliedTo.id)}
      accessibilityRole="button"
      accessibilityLabel="Vai al messaggio originale"
      style={[styles.quote, mine && styles.quoteMine]}
    >
      {repliedTo ? (
        <>
          <Text style={[styles.quoteName, mine && styles.textMine]} numberOfLines={1}>
            {senderLabel(repliedTo)}
          </Text>
          <Text style={[styles.quoteText, mine && styles.textMine]} numberOfLines={2}>
            {messagePreview(repliedTo)}
          </Text>
        </>
      ) : (
        <Text style={[styles.quoteText, mine && styles.textMine]}>Messaggio non disponibile</Text>
      )}
    </Pressable>
  );

  const bubble =
    message.kind === 'text' ? (
      <Pressable onLongPress={reply} style={[styles.bubble, styles.textBubble, mine && styles.bubbleMine]}>
        {showName && <Text style={styles.sender}>{message.senderName}</Text>}
        {quote}
        <Text style={[styles.text, mine && styles.textMine]}>{message.text}</Text>
        {meta}
      </Pressable>
    ) : (
      <Pressable
        onPress={onPlayPress}
        onLongPress={reply}
        accessibilityRole="button"
        accessibilityLabel={playing ? 'Ferma il messaggio vocale' : 'Ascolta il messaggio vocale'}
        style={[styles.bubble, styles.textBubble, mine && styles.bubbleMine]}
      >
        {showName && <Text style={styles.sender}>{message.senderName}</Text>}
        {quote}
        <View style={styles.audioRow}>
          <Ionicons name={playing ? 'pause' : 'play'} size={20} color={mine ? colors.night : colors.snow} />
          {message.waveform && message.waveform.length > 0 && (
            <Waveform levels={message.waveform} color={mine ? colors.night : colors.snow} height={22} />
          )}
          <Text style={[styles.meta, mine && styles.metaMine]}>{formatAudioDuration(message.durationMs)}</Text>
          {!message.read && <View style={styles.unread} />}
        </View>
        {meta}
      </Pressable>
    );

  return (
    <SwipeToReply onReply={onReply}>
      <View style={[styles.row, mine && styles.rowMine, highlighted && styles.rowHighlighted]}>
        {avatar !== 'none' && (
          <View style={styles.avatarSlot}>
            {avatar === 'show' && sender && <FriendAvatar friend={sender} size={AVATAR_SIZE} showStatus={false} />}
          </View>
        )}
        {bubble}
      </View>
    </SwipeToReply>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 16, paddingVertical: 3 },
  rowMine: { justifyContent: 'flex-end' },
  rowHighlighted: { backgroundColor: 'rgba(127, 212, 255, 0.22)' },
  avatarSlot: { width: AVATAR_SIZE },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  textBubble: { gap: 4 },
  audioRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bubbleMine: { backgroundColor: colors.accent, borderColor: colors.accent },
  sender: { color: colors.snow, fontSize: 14, fontWeight: '700' },
  text: { color: colors.snow, fontSize: 16 },
  textMine: { color: colors.night },
  meta: { color: colors.snowMuted, fontSize: 12 },
  metaMine: { color: colors.night },
  unread: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E5484D' },
  quote: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  quoteMine: { borderLeftColor: colors.night, backgroundColor: 'rgba(7, 19, 31, 0.12)' },
  quoteName: { color: colors.snow, fontSize: 13, fontWeight: '700' },
  quoteText: { color: colors.snowMuted, fontSize: 13 },
});

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';
import { getChannel } from '@/features/chat/channels';
import { useChat } from '@/features/chat/chat-store';
import { Composer } from '@/features/chat/composer';
import { MessageRow } from '@/features/chat/message-row';
import type { AudioMessage, Message } from '@/features/chat/types';
import { ME_ID } from '@/features/chat/types';
import { useAudioQueue } from '@/features/chat/use-audio-queue';

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const { channelId, autoplay } = useLocalSearchParams<{ channelId: string; autoplay?: string }>();
  const channel = getChannel(channelId);
  const { messages, markRead, setActiveChannel } = useChat();
  const player = useAudioQueue((message) => markRead([message.id]));
  const listRef = useRef<FlatList<Message>>(null);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const highlightTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const channelMessages = messages.filter((m) => m.channelId === channelId);
  const byId = useMemo(() => new Map(channelMessages.map((m) => [m.id, m])), [messages, channelId]);
  const unreadAudio = channelMessages.filter((m): m is AudioMessage => m.kind === 'audio' && !m.read);

  // Mentre la chat è aperta: testi letti, niente notifiche, e quella esistente sparisce.
  useEffect(() => {
    setActiveChannel(channelId);
    return () => setActiveChannel(null);
  }, [channelId, setActiveChannel]);

  // Arrivati da "Ascolta" nella notifica: riproduce subito gli audio non ascoltati.
  useEffect(() => {
    if (autoplay === '1') player.play(unreadAudio);
  }, []);

  useEffect(() => () => clearTimeout(highlightTimer.current), []);

  /** Tocco su una citazione: scorre fino al messaggio originale e lo evidenzia. */
  function jumpTo(messageId: string) {
    const index = channelMessages.findIndex((m) => m.id === messageId);
    if (index < 0) return;
    listRef.current?.scrollToIndex({ index, viewPosition: 0.5, animated: true });
    setHighlightedId(messageId);
    clearTimeout(highlightTimer.current);
    highlightTimer.current = setTimeout(() => setHighlightedId(null), 1500);
  }

  if (!channel) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.empty}>Chat non trovata.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Indietro">
          <Ionicons name="chevron-back" size={26} color={colors.snow} />
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>{channel.name}</Text>
        {unreadAudio.length > 0 && (
          <Pressable onPress={() => player.play(unreadAudio)} style={styles.listenAll}>
            <Text style={styles.listenAllText}>Ascolta tutti ({unreadAudio.length})</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        ref={listRef}
        data={channelMessages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        extraData={[highlightedId, player.playingId]}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        // Messaggio lontano non ancora misurato: ci si avvicina a stima e poi si riprova.
        onScrollToIndexFailed={(info) => {
          listRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: true });
          setTimeout(() => listRef.current?.scrollToIndex({ index: info.index, viewPosition: 0.5, animated: true }), 250);
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>Nessun messaggio. Scrivi qualcosa o tieni premuto 🎙 per parlare.</Text>
        }
        renderItem={({ item, index }) => {
          // Nel gruppo, per i messaggi degli altri: nome sul primo di una serie, avatar sull'ultimo.
          const others = channel.kind === 'group' && item.senderId !== ME_ID;
          const sameAsPrev = channelMessages[index - 1]?.senderId === item.senderId;
          const sameAsNext = channelMessages[index + 1]?.senderId === item.senderId;
          return (
            <MessageRow
              message={item}
              repliedTo={item.replyToId ? (byId.get(item.replyToId) ?? null) : null}
              showName={others && !sameAsPrev}
              avatar={!others ? 'none' : sameAsNext ? 'space' : 'show'}
              playing={player.playingId === item.id}
              highlighted={highlightedId === item.id}
              onPlayPress={() =>
                item.kind === 'audio' && (player.playingId === item.id ? player.stop() : player.play([item]))
              }
              onReply={() => setReplyTo(item)}
              onQuotePress={jumpTo}
            />
          );
        }}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Composer channel={channel} replyTo={replyTo} onCancelReply={() => setReplyTo(null)} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  center: { alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  title: { flex: 1, color: colors.snow, fontSize: 20, fontWeight: '700' },
  listenAll: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: colors.accent },
  listenAllText: { color: colors.night, fontSize: 13, fontWeight: '700' },
  list: { paddingVertical: 8, flexGrow: 1 },
  empty: { color: colors.snowMuted, fontSize: 14, textAlign: 'center', padding: 24 },
  footer: { paddingHorizontal: 16, paddingTop: 12 },
});

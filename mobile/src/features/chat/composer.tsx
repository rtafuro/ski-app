import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '@/constants/theme';
import { formatAudioDuration, messagePreview, senderLabel } from './channels';
import { useChat } from './chat-store';
import { CANCEL_DISTANCE, MIC_SIZE, MicButton } from './mic-button';
import type { Channel, Message } from './types';
import { ME_ID } from './types';
import { usePushToTalk } from './use-push-to-talk';
import { downsample, Waveform } from './waveform';

/** Barre salvate nel messaggio e barre visibili durante la registrazione. */
const SAVED_BARS = 32;
const LIVE_BARS = 28;

type ComposerProps = {
  channel: Channel;
  /* Messaggio a cui si sta rispondendo (testo o vocale). */
  replyTo: Message | null;
  onCancelReply: () => void;
};

/**
 * Barra in fondo alla chat.
 * Campo vuoto → tieni premuto 🎙 per parlare (trascina a sinistra per annullare); con testo → invia.
 */
export function Composer({ channel, replyTo, onCancelReply }: ComposerProps) {
  const { addMessage } = useChat();
  const [text, setText] = useState('');
  const [slideX, setSlideX] = useState(0);
  const trimmed = text.trim();

  const ptt = usePushToTalk((uri, durationMs, levels) => {
    addMessage({
      kind: 'audio',
      channelId: channel.id,
      senderId: ME_ID,
      senderName: 'Tu',
      source: uri,
      durationMs,
      waveform: downsample(levels, SAVED_BARS),
      replyToId: replyTo?.id,
    });
    onCancelReply();
  });
  const cancelArmed = slideX <= -CANCEL_DISTANCE;

  function send() {
    if (!trimmed) return;
    addMessage({
      kind: 'text',
      channelId: channel.id,
      senderId: ME_ID,
      senderName: 'Tu',
      text: trimmed,
      replyToId: replyTo?.id,
    });
    setText('');
    onCancelReply();
  }

  return (
    <View style={styles.wrapper}>
      {replyTo && (
        <View style={styles.reply}>
          <View style={styles.replyText}>
            <Text style={styles.replyName} numberOfLines={1}>Rispondi a {senderLabel(replyTo)}</Text>
            <Text style={styles.replyPreview} numberOfLines={1}>{messagePreview(replyTo)}</Text>
          </View>
          <Pressable onPress={onCancelReply} hitSlop={10} accessibilityRole="button" accessibilityLabel="Annulla risposta">
            <Ionicons name="close" size={20} color={colors.snowMuted} />
          </Pressable>
        </View>
      )}

      <View style={styles.row}>
        {ptt.talking ? (
          // Durante la registrazione: tempo, onde sonore e invito ad annullare.
          <View style={[styles.field, styles.recording]}>
            <View style={styles.recDot} />
            <Text style={styles.timer}>{formatAudioDuration(Math.max(1000, ptt.elapsedMs))}</Text>
            <View style={styles.liveWave}>
              <Waveform levels={ptt.levels.slice(-LIVE_BARS)} color={cancelArmed ? '#E5484D' : colors.accent} />
            </View>
            <Text style={[styles.hint, cancelArmed && styles.hintCancel]} numberOfLines={1}>
              {cancelArmed ? '🗑 Rilascia' : '‹ Annulla'}
            </Text>
          </View>
        ) : (
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Scrivi un messaggio…"
            placeholderTextColor={colors.snowMuted}
            multiline
            style={[styles.field, styles.input]}
          />
        )}

        {trimmed && !ptt.talking ? (
          <Pressable onPress={send} accessibilityRole="button" accessibilityLabel="Invia" style={styles.send}>
            <Ionicons name="send" size={20} color={colors.night} />
          </Pressable>
        ) : (
          <MicButton
            talking={ptt.talking}
            offsetX={slideX}
            onPressIn={() => {
              setSlideX(0);
              void ptt.start();
            }}
            onMove={setSlideX}
            onRelease={(cancelled) => {
              setSlideX(0);
              void (cancelled ? ptt.cancel() : ptt.stop());
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 8 },
  reply: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    backgroundColor: colors.glass,
  },
  replyText: { flex: 1 },
  replyName: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  replyPreview: { color: colors.snowMuted, fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  field: {
    flex: 1,
    minHeight: MIC_SIZE,
    borderRadius: MIC_SIZE / 2,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
  },
  input: {
    maxHeight: 120,
    paddingHorizontal: 16,
    paddingTop: 13,
    paddingBottom: 13,
    color: colors.snow,
    fontSize: 16,
  },
  recording: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, overflow: 'hidden' },
  recDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E5484D' },
  timer: { color: colors.snow, fontSize: 15, fontVariant: ['tabular-nums'] },
  liveWave: { flex: 1, overflow: 'hidden', alignItems: 'flex-end' },
  hint: { color: colors.snowMuted, fontSize: 13 },
  hintCancel: { color: '#E5484D', fontWeight: '700' },
  send: {
    width: MIC_SIZE,
    height: MIC_SIZE,
    borderRadius: MIC_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
});

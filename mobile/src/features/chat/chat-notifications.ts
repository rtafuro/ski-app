import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { formatAudioDuration, senderLabel } from './channels';
import type { Channel, Message } from './types';

const ALERT_CHANNEL = 'chat-alert';
const SILENT_CHANNEL = 'chat-silent';
const CATEGORY = 'chat';
export const ACTION_LISTEN = 'listen';
export const ACTION_REPLY = 'reply';

/** Dopo quanto silenzio un nuovo messaggio torna a far vibrare il telefono. */
const QUIET_MS = 2 * 60_000;
const lastAlertAt = new Map<string, number>();

const notificationId = (channelId: string) => `chat-${channelId}`;

/** Permessi, canali Android (con/senza vibrazione) e pulsanti Ascolta/Rispondi. */
export async function setupChatNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  await Notifications.requestPermissionsAsync();

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ALERT_CHANNEL, {
      name: 'Messaggi',
      importance: Notifications.AndroidImportance.HIGH,
      enableVibrate: true,
      vibrationPattern: [0, 250, 120, 250],
    });
    await Notifications.setNotificationChannelAsync(SILENT_CHANNEL, {
      name: 'Messaggi (aggiornamenti)',
      importance: Notifications.AndroidImportance.LOW,
      enableVibrate: false,
      sound: null,
    });
  }

  await Notifications.setNotificationCategoryAsync(CATEGORY, [
    { identifier: ACTION_LISTEN, buttonTitle: 'Ascolta', options: { opensAppToForeground: true } },
    { identifier: ACTION_REPLY, buttonTitle: 'Rispondi', options: { opensAppToForeground: true } },
  ]);
}

/** "Marco: Ci vediamo al rifugio?", "Giulia 🎙 0:02", "Marco ↩ Tu: Arrivo!" */
function describe(message: Message, all: Message[]): string {
  const repliedTo = message.replyToId ? all.find((m) => m.id === message.replyToId) : undefined;
  const who = repliedTo ? `${message.senderName} ↩ ${senderLabel(repliedTo)}` : message.senderName;
  return message.kind === 'text' ? `${who}: ${message.text}` : `${who} 🎙 ${formatAudioDuration(message.durationMs)}`;
}

/** Crea o aggiorna l'unica notifica del canale con i messaggi non letti (`all` serve per le risposte). */
export async function notifyChannel(channel: Channel, unread: Message[], all: Message[]) {
  if (unread.length === 0) return;

  const now = Date.now();
  const alert = now - (lastAlertAt.get(channel.id) ?? 0) > QUIET_MS;
  if (alert) lastAlertAt.set(channel.id, now);

  await Notifications.scheduleNotificationAsync({
    identifier: notificationId(channel.id), // stesso id → aggiorna invece di aggiungere
    content: {
      title: `${channel.name} · ${unread.length} ${unread.length === 1 ? 'nuovo' : 'nuovi'}`,
      body: unread.slice(-5).map((m) => describe(m, all)).join('\n'),
      categoryIdentifier: CATEGORY,
      data: { channelId: channel.id },
    },
    trigger: Platform.OS === 'android' ? { channelId: alert ? ALERT_CHANNEL : SILENT_CHANNEL } : null,
  });
}

export async function dismissChannelNotification(channelId: string) {
  await Notifications.dismissNotificationAsync(notificationId(channelId));
}
